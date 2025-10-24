import React, { useState, useEffect } from 'react';
import { UserStory, Niche, Tag, NewUserStory } from '../types';
import MultiSelectDropdown from './MultiSelectDropdown';

interface UserStoryFormProps {
  onSubmit: (story: NewUserStory, id?: number) => void;
  storyToEdit?: UserStory | null;
  allNiches: Niche[];
  allTags: Tag[];
  onCancel?: () => void;
}

const UserStoryForm: React.FC<UserStoryFormProps> = ({ onSubmit, storyToEdit, allNiches, allTags, onCancel }) => {
  const [nicheIds, setNicheIds] = useState<string[]>([]);
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [storyText, setStoryText] = useState('');
  const [acceptanceCriteria, setAcceptanceCriteria] = useState('');
  
  useEffect(() => {
    if (storyToEdit) {
      setNicheIds(storyToEdit.niches.map(n => String(n.id)));
      setTagIds(storyToEdit.tags.map(t => String(t.id)));
      setStoryText(storyToEdit.story_text);
      setAcceptanceCriteria(storyToEdit.acceptance_criteria.join('\n'));
    } else {
      setNicheIds([]);
      setTagIds([]);
      setStoryText('');
      setAcceptanceCriteria('');
    }
  }, [storyToEdit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyText.trim() || nicheIds.length === 0) {
        alert("Please provide a user story and select at least one niche.");
        return;
    }

    const newStory: NewUserStory = {
      nicheIds: nicheIds.map(Number),
      tagIds: tagIds.map(Number),
      story_text: storyText.trim(),
      acceptance_criteria: acceptanceCriteria.split('\n').map(c => c.trim()).filter(Boolean),
    };
    
    onSubmit(newStory, storyToEdit?.id);
  };

  return (
      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 rounded-lg border border-slate-200">
        <h2 className="text-2xl font-bold text-slate-800">{storyToEdit ? 'Edit User Story' : 'Create a User Story'}</h2>
        
        <MultiSelectDropdown
            label="Select Niches"
            options={allNiches}
            selectedOptions={nicheIds}
            onSelectionChange={setNicheIds}
        />
        
        <MultiSelectDropdown
            label="Select Tags"
            options={allTags}
            selectedOptions={tagIds}
            onSelectionChange={setTagIds}
        />

        <div>
          <label htmlFor="storyText" className="block text-sm font-medium text-slate-600 mb-1">User Story</label>
          <textarea
            id="storyText"
            rows={4}
            value={storyText}
            onChange={(e) => setStoryText(e.target.value)}
            className="w-full bg-slate-50 border border-slate-300 rounded-md px-3 py-2 text-slate-800 placeholder-slate-400 focus:ring-indigo-500 focus:border-indigo-500 transition"
            placeholder="As a..., I want to..., so that..."
            required
          />
        </div>
        <div>
          <label htmlFor="acceptanceCriteria" className="block text-sm font-medium text-slate-600 mb-1">Acceptance Criteria (one per line)</label>
          <textarea
            id="acceptanceCriteria"
            rows={5}
            value={acceptanceCriteria}
            onChange={(e) => setAcceptanceCriteria(e.target.value)}
            className="w-full bg-slate-50 border border-slate-300 rounded-md px-3 py-2 text-slate-800 placeholder-slate-400 focus:ring-indigo-500 focus:border-indigo-500 transition"
            placeholder="- Criterion 1&#10;- Criterion 2"
          />
        </div>
        
        <div className="flex justify-end space-x-4">
            {onCancel && (
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 rounded-md text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors font-semibold"
                >
                    Cancel
                </button>
            )}
            <button
                type="submit"
                className="px-6 py-2 rounded-md text-white bg-indigo-600 hover:bg-indigo-500 font-semibold transition-colors shadow-md"
            >
                {storyToEdit ? 'Save Changes' : 'Create Story'}
            </button>
        </div>
      </form>
  );
};

export default UserStoryForm;