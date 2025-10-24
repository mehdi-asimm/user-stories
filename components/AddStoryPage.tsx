import React, { useState } from 'react';
// FIX: Corrected import to get Page type from types.ts
import { NewUserStory, Niche, Tag, Page } from '../types';
import UserStoryForm from './UserStoryForm';
import { SparklesIcon } from './icons';

interface AddStoryPageProps {
    addStory: (storyData: NewUserStory) => Promise<void>;
    generateAndAddStories: (businessContext: string, niche: Niche) => Promise<boolean>;
    isLoading: boolean;
    niches: Niche[];
    tags: Tag[];
    setCurrentPage: (page: Page) => void;
}

const AiGeneratorForm: React.FC<Omit<AddStoryPageProps, 'addStory' | 'tags'>> = ({ generateAndAddStories, isLoading, niches, setCurrentPage }) => {
    const [businessContext, setBusinessContext] = useState('');
    const [nicheId, setNicheId] = useState('');

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        const selectedNiche = niches.find(n => n.id === Number(nicheId));
        if (!businessContext.trim() || !selectedNiche) return;

        const success = await generateAndAddStories(businessContext, selectedNiche);
        if (success) {
            setBusinessContext('');
            setNicheId('');
            setCurrentPage('stories');
        }
    };
    
    return (
         <form onSubmit={handleGenerate} className="space-y-6 bg-white p-8 rounded-lg border border-slate-200">
            <div className="flex items-center gap-3">
                <SparklesIcon className="w-8 h-8 text-indigo-500" />
                <h2 className="text-2xl font-bold text-slate-800">Generate Stories with AI</h2>
            </div>
            <div>
                <label htmlFor="ai-niche" className="block text-sm font-medium text-slate-600 mb-1">Niche</label>
                <select
                    id="ai-niche"
                    value={nicheId}
                    onChange={(e) => setNicheId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-md px-3 py-2 text-slate-800 focus:ring-indigo-500 focus:border-indigo-500 transition"
                    required
                >
                    <option value="" disabled>Select a niche</option>
                    {niches.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="businessContext" className="block text-sm font-medium text-slate-600 mb-1">Business Context</label>
                <textarea
                    id="businessContext"
                    rows={6}
                    value={businessContext}
                    onChange={(e) => setBusinessContext(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-md px-3 py-2 text-slate-800 placeholder-slate-400 focus:ring-indigo-500 focus:border-indigo-500 transition"
                    placeholder="Describe the feature, goal, or problem you are trying to solve..."
                    required
                />
            </div>
            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={isLoading || !nicheId}
                    className="inline-flex items-center justify-center px-6 py-3 rounded-md text-white bg-indigo-600 hover:bg-indigo-500 font-semibold transition-colors shadow-lg disabled:bg-indigo-400 disabled:cursor-not-allowed"
                >
                    {isLoading ? (
                    <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Generating...
                    </>
                    ) : (
                    <>
                        <SparklesIcon className="w-5 h-5 mr-2" />
                        Generate Stories
                    </>
                    )}
                </button>
            </div>
        </form>
    );
};

const AddStoryPage: React.FC<AddStoryPageProps> = (props) => {
    const [formSubmitted, setFormSubmitted] = useState(false);

    const handleManualSubmit = async (storyData: NewUserStory) => {
        await props.addStory(storyData);
        setFormSubmitted(true);
        setTimeout(() => {
            props.setCurrentPage('stories');
        }, 1500)
    };

    if (formSubmitted) {
        return (
            <div className="max-w-xl mx-auto text-center py-20 animate-fade-in">
                 <h2 className="text-3xl font-bold text-slate-800 mb-4">Story Created Successfully!</h2>
                 <p className="text-slate-500">Redirecting you to the story library...</p>
            </div>
        )
    }

    return (
        <div className="space-y-8 animate-fade-in">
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
                <h1 className="text-4xl font-bold text-slate-900">Add a New Story</h1>
                <p className="text-slate-500 mt-1">Create stories manually or let our AI assistant generate them for you.</p>
            </header>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <UserStoryForm 
                    onSubmit={handleManualSubmit} 
                    allNiches={props.niches} 
                    allTags={props.tags}
                />
                <AiGeneratorForm {...props} />
            </div>
        </div>
    )
}

export default AddStoryPage;
