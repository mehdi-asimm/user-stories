import { useState, useEffect, useCallback } from 'react';
import { Tag } from '../types';
import { supabase } from '../lib/supabaseClient';

export const useTags = (isAuthed: boolean) => {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTags = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('tags').select('*').order('name');
      if (error) throw error;
      setTags(data || []);
    } catch (error) {
      console.error('Error fetching tags:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthed) {
        fetchTags();
    }
  }, [isAuthed, fetchTags]);


  const addTag = async (tagData: Omit<Tag, 'id' | 'created_at' | 'created_by'>, userId: string): Promise<Tag | null> => {
     try {
        const { data, error } = await supabase
            .from('tags')
            .insert({ ...tagData, created_by: userId })
            .select()
            .single();
        if (error) throw error;
        setTags(prev => [...prev, data].sort((a,b) => a.name.localeCompare(b.name)));
        return data;
    } catch(error) {
        console.error('Error adding tag:', error);
        return null;
    }
  };

  const updateTag = async (id: number, updatedData: Omit<Tag, 'id' | 'created_at' | 'created_by'>) => {
    try {
        const { data, error } = await supabase
            .from('tags')
            .update(updatedData)
            .eq('id', id)
            .select()
            .single();
        if (error) throw error;
        setTags(prev => prev.map(tag => (tag.id === id ? data : tag)));
    } catch(error) {
        console.error('Error updating tag:', error);
    }
  };

  const deleteTag = async (id: number) => {
    try {
        const { error } = await supabase.from('tags').delete().eq('id', id);
        if (error) throw error;
        setTags(prev => prev.filter(tag => tag.id !== id));
    } catch(error) {
        console.error('Error deleting tag:', error);
    }
  };

  return {
    tags,
    loading,
    addTag,
    updateTag,
    deleteTag,
  };
};
