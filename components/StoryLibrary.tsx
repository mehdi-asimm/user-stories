import React, { useState, useMemo } from 'react';
import { UserStory, Niche, Tag, PermissionSet, Profile, NewUserStory } from '../types';
import Modal from './Modal';
import UserStoryForm from './UserStoryForm';
import { PencilIcon, TrashIcon } from './icons';
import MultiSelectDropdown from './MultiSelectDropdown';

interface StoryLibraryProps {
    stories: UserStory[];
    niches: Niche[];
    tags: Tag[];
    permissions: PermissionSet;
    users: Profile[];
    updateStory: (id: number, updatedData: NewUserStory) => Promise<void>;
    deleteStory: (id: number) => Promise<void>;
    isLoading: boolean;
}

const StoryCard: React.FC<{
    story: UserStory;
    users: Profile[];
    permissions: PermissionSet;
    onEdit: () => void;
    onDelete: () => void;
}> = ({ story, users, permissions, onEdit, onDelete }) => {
    const creator = users.find(u => u.id === story.created_by)?.email || 'Unknown';

    return (
    <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow duration-300">
        <div>
            <p className="text-slate-700 mb-4">{story.story_text}</p>
            {story.acceptance_criteria.length > 0 && (
                <ul className="list-disc list-inside text-slate-500 text-sm space-y-1 mb-4">
                    {story.acceptance_criteria.slice(0, 3).map((ac, i) => <li key={i}>{ac}</li>)}
                    {story.acceptance_criteria.length > 3 && <li className="text-xs font-medium text-slate-400">...and {story.acceptance_criteria.length - 3} more.</li>}
                </ul>
            )}
             <div className="text-xs text-slate-400 mb-4">Created by: <span className="font-medium">{creator}</span></div>
            <div className="flex flex-wrap gap-2 mb-4">
                {story.tags.map(tag => (
                    <span key={tag.id} className="bg-slate-100 text-slate-600 text-xs font-semibold px-2 py-1 rounded-full">{tag.name}</span>
                ))}
            </div>
        </div>
        <div className="flex justify-between items-center pt-4 border-t border-slate-200">
            <div className="flex flex-wrap gap-1">
                {story.niches.map(niche => (
                    <span key={niche.id} className="text-xs font-medium bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">{niche.name}</span>
                ))}
            </div>
            <div className="flex space-x-3">
                {permissions.canEditStory && <button onClick={onEdit} className="text-slate-400 hover:text-indigo-600 transition-colors"><PencilIcon className="w-5 h-5" /></button>}
                {permissions.canDeleteStory && <button onClick={onDelete} className="text-slate-400 hover:text-red-500 transition-colors"><TrashIcon className="w-5 h-5" /></button>}
            </div>
        </div>
    </div>
)};

const LoadingSkeleton: React.FC = () => (
    <div className="space-y-6 animate-pulse">
        <header>
            <div className="h-10 bg-slate-200 rounded w-1/3"></div>
            <div className="h-4 bg-slate-200 rounded w-1/2 mt-2"></div>
        </header>
        <div className="bg-slate-200 p-5 rounded-lg h-36"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-slate-200 rounded-lg h-64"></div>
            <div className="bg-slate-200 rounded-lg h-64"></div>
            <div className="bg-slate-200 rounded-lg h-64"></div>
        </div>
    </div>
);

const StoryLibrary: React.FC<StoryLibraryProps> = ({ stories, niches, tags, permissions, users, updateStory, deleteStory, isLoading }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedNicheIds, setSelectedNicheIds] = useState<number[]>([]);
    const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [storyToEdit, setStoryToEdit] = useState<UserStory | null>(null);

    const handleEditClick = (story: UserStory) => {
        setStoryToEdit(story);
        setIsFormOpen(true);
    };

    const handleFormSubmit = async (storyData: NewUserStory, id?: number) => {
        if (id) {
            await updateStory(id, storyData);
        }
        setIsFormOpen(false);
        setStoryToEdit(null);
    };

    const filteredStories = useMemo(() => {
        return stories.filter(story => {
            const nicheMatch = selectedNicheIds.length === 0 || story.niches.some(n => selectedNicheIds.includes(n.id));
            const tagMatch = selectedTagIds.length === 0 || story.tags.some(t => selectedTagIds.includes(t.id));
            
            const searchLower = searchTerm.toLowerCase();
            const tagNames = story.tags.map(t => t.name).join(' ').toLowerCase();

            const searchMatch = !searchTerm || 
                story.story_text.toLowerCase().includes(searchLower) || 
                story.acceptance_criteria.join(' ').toLowerCase().includes(searchLower) ||
                tagNames.includes(searchLower);

            return nicheMatch && tagMatch && searchMatch;
        });
    }, [stories, searchTerm, selectedNicheIds, selectedTagIds]);
    
    // Convert IDs from strings (from MultiSelect) to numbers for filtering
    const handleNicheFilterChange = (ids: string[]) => setSelectedNicheIds(ids.map(Number));
    const handleTagFilterChange = (ids: string[]) => setSelectedTagIds(ids.map(Number));

    if (isLoading) {
        return <LoadingSkeleton />;
    }

    return (
        <>
            <div className="space-y-6 animate-fade-in">
                <style>{`
                    @keyframes fade-in {
                        from { opacity: 0; transform: translateY(10px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                    .animate-fade-in {
                        animation: fade-in 0.4s ease-out forwards;
                    }
                `}</style>
                <header>
                    <h1 className="text-4xl font-bold text-slate-900">Story Library</h1>
                    <p className="text-slate-500 mt-1">Search, filter, and manage all your user stories.</p>
                </header>

                <div className="bg-white p-5 rounded-lg border border-slate-200 space-y-4">
                    <input
                        type="text"
                        placeholder="Search stories by keyword, criteria, or tag..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-md py-2 px-4 text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <MultiSelectDropdown 
                            label="Filter by Niche"
                            options={niches}
                            selectedOptions={selectedNicheIds.map(String)}
                            onSelectionChange={handleNicheFilterChange}
                        />
                        <MultiSelectDropdown 
                            label="Filter by Tag"
                            options={tags}
                            selectedOptions={selectedTagIds.map(String)}
                            onSelectionChange={handleTagFilterChange}
                        />
                        {(selectedNicheIds.length > 0 || selectedTagIds.length > 0) && (
                            <button
                                onClick={() => { setSelectedNicheIds([]); setSelectedTagIds([]); }}
                                className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors h-10 px-4 text-left sm:text-center"
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                </div>


                {filteredStories.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredStories.map(story => (
                            <StoryCard 
                                key={story.id} 
                                story={story} 
                                permissions={permissions}
                                users={users}
                                onEdit={() => handleEditClick(story)} 
                                onDelete={() => deleteStory(story.id)} 
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-white rounded-lg border border-slate-200">
                        <h2 className="text-2xl font-semibold text-slate-600 mb-2">No stories match your filters.</h2>
                        <p className="text-slate-400">Try adjusting your search or filter criteria.</p>
                    </div>
                )}
            </div>

            <Modal isOpen={isFormOpen} onClose={() => { setIsFormOpen(false); setStoryToEdit(null); }} title="Edit User Story">
                <UserStoryForm 
                    onSubmit={handleFormSubmit}
                    storyToEdit={storyToEdit}
                    allNiches={niches}
                    allTags={tags}
                    onCancel={() => { setIsFormOpen(false); setStoryToEdit(null); }}
                />
            </Modal>
        </>
    );
};

export default StoryLibrary;

