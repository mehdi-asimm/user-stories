import { useState, useEffect, useCallback } from 'react';
import { UserStory, NewUserStory, Niche, Tag } from '../types';
import { supabase } from '../lib/supabaseClient';
import { useTags } from './useTags';

type StoryFromDB = Omit<UserStory, 'niches' | 'tags'> & {
    story_niches: { niches: Niche }[];
    story_tags: { tags: Tag }[];
};

const transformStoryData = (dbStory: StoryFromDB): UserStory => ({
    ...dbStory,
    niches: dbStory.story_niches.map(n => n.niches).filter(Boolean),
    tags: dbStory.story_tags.map(t => t.tags).filter(Boolean)
});


export const useUserStories = (isAuthed: boolean) => {
    const [stories, setStories] = useState<UserStory[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchStories = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data, error } = await supabase
                .from('user_stories')
                .select(`
                    *,
                    story_niches ( niches (*) ),
                    story_tags ( tags (*) )
                `)
                .order('created_at', { ascending: false });

            if (error) throw error;

            const transformedData = data.map(transformStoryData as (story: any) => UserStory);
            setStories(transformedData);
        } catch (e: any) {
            console.error('Error fetching stories:', e);
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isAuthed) {
            fetchStories();
        }
    }, [isAuthed, fetchStories]);

    const addStory = async (storyData: NewUserStory, userId: string) => {
        setLoading(true);
        try {
            const { data: newStory, error: storyError } = await supabase
                .from('user_stories')
                .insert({
                    story_text: storyData.story_text,
                    acceptance_criteria: storyData.acceptance_criteria,
                    created_by: userId
                })
                .select()
                .single();
            if (storyError) throw storyError;

            if (storyData.nicheIds.length > 0) {
                const nicheLinks = storyData.nicheIds.map(niche_id => ({ story_id: newStory.id, niche_id }));
                const { error: nicheError } = await supabase.from('story_niches').insert(nicheLinks);
                if (nicheError) throw nicheError;
            }

            if (storyData.tagIds.length > 0) {
                const tagLinks = storyData.tagIds.map(tag_id => ({ story_id: newStory.id, tag_id }));
                const { error: tagError } = await supabase.from('story_tags').insert(tagLinks);
                if (tagError) throw tagError;
            }
            
            await fetchStories();

        } catch (e: any) {
            console.error("Error adding story:", e);
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    const updateStory = async (id: number, updatedData: NewUserStory) => {
        setLoading(true);
        try {
            const { error: storyError } = await supabase.from('user_stories')
                .update({ story_text: updatedData.story_text, acceptance_criteria: updatedData.acceptance_criteria })
                .eq('id', id);
            if (storyError) throw storyError;

            const { error: deleteNicheError } = await supabase.from('story_niches').delete().eq('story_id', id);
            if(deleteNicheError) throw deleteNicheError;
            if(updatedData.nicheIds.length > 0) {
                const nicheLinks = updatedData.nicheIds.map(niche_id => ({ story_id: id, niche_id }));
                const { error: insertNicheError } = await supabase.from('story_niches').insert(nicheLinks);
                if(insertNicheError) throw insertNicheError;
            }

            const { error: deleteTagError } = await supabase.from('story_tags').delete().eq('story_id', id);
            if(deleteTagError) throw deleteTagError;
            if (updatedData.tagIds.length > 0) {
                const tagLinks = updatedData.tagIds.map(tag_id => ({ story_id: id, tag_id }));
                const { error: insertTagError } = await supabase.from('story_tags').insert(tagLinks);
                if(insertTagError) throw insertTagError;
            }
            
            await fetchStories();
        } catch (e: any) {
             console.error("Error updating story:", e);
             setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    const deleteStory = async (id: number) => {
        setLoading(true);
         try {
            const { error } = await supabase.from('user_stories').delete().eq('id', id);
            if (error) throw error;
            setStories(prev => prev.filter(story => story.id !== id));
        } catch (e: any) {
             console.error("Error deleting story:", e);
             setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    const generateAndAddStories = async (businessContext: string, niche: Niche, userId: string, allTags: Tag[], addTag: (tagData: Omit<Tag, 'id' | 'created_at' | 'created_by'>, userId: string) => Promise<Tag | null>): Promise<boolean> => {
        setLoading(true);
        setError(null);
        try {
            const { data: generatedData, error: functionError } = await supabase.functions.invoke('generate-stories', {
                body: { businessContext, nicheName: niche.name },
            });

            if (functionError) throw functionError;
            if (!generatedData || generatedData.length === 0) {
                throw new Error("AI returned no stories.");
            }

            // FIX: Explicitly type `generatedData` to ensure `allGeneratedTagNames` is correctly inferred as a `string[]`.
            // This resolves downstream errors where tag names were being treated as `unknown`.
            const allGeneratedTagNames = [...new Set((generatedData as { tags?: string[] }[]).flatMap(story => story.tags || []))];
            const existingTagMap = new Map(allTags.map(tag => [tag.name.toLowerCase(), tag]));
            const newTagNames = allGeneratedTagNames.filter(name => !existingTagMap.has(name.toLowerCase()));

            const newTags: Tag[] = [];
            for (const tagName of newTagNames) {
                const newTag = await addTag({ name: tagName }, userId);
                if (newTag) {
                    newTags.push(newTag);
                    existingTagMap.set(newTag.name.toLowerCase(), newTag);
                }
            }

            for (const story of generatedData as any[]) {
                const tagIds = (story.tags || [])
                    .map((tagName: string) => existingTagMap.get(tagName.toLowerCase())?.id)
                    .filter((id: number | undefined): id is number => id !== undefined);

                const newStoryData: NewUserStory = {
                    story_text: story.storyText,
                    acceptance_criteria: story.acceptanceCriteria,
                    nicheIds: [niche.id],
                    tagIds: tagIds,
                };

                // Insert story without triggering a full state refetch for each one
                 const { data: newStory, error: storyError } = await supabase
                    .from('user_stories')
                    .insert({ story_text: newStoryData.story_text, acceptance_criteria: newStoryData.acceptance_criteria, created_by: userId })
                    .select().single();
                if (storyError) throw storyError;

                const nicheLinks = newStoryData.nicheIds.map(niche_id => ({ story_id: newStory.id, niche_id }));
                await supabase.from('story_niches').insert(nicheLinks);
                
                if (tagIds.length > 0) {
                    const tagLinks = tagIds.map(tag_id => ({ story_id: newStory.id, tag_id }));
                    await supabase.from('story_tags').insert(tagLinks);
                }
            }

            await fetchStories();
            return true;
        } catch (e: any) {
            setError(e.message || "An unknown error occurred while generating stories.");
            console.error(e);
            return false;
        } finally {
            setLoading(false);
        }
    };

    return {
        stories,
        loading,
        error,
        addStory,
        updateStory,
        deleteStory,
        generateAndAddStories,
    };
};