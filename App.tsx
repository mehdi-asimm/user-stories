import React, { useState, useEffect } from 'react';
import { useUserStories } from './hooks/useUserStories';
import { useUsers } from './hooks/useUsers';
import { useNiches } from './hooks/useNiches';
import { useTags } from './hooks/useTags';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import StoryLibrary from './components/StoryLibrary';
import AddStoryPage from './components/AddStoryPage';
import ManageItemsPage from './components/ManageItemsPage';
import UserManagementPage from './components/UserManagementPage';
import LoginPage from './components/LoginPage';
import { NewUserStory, Niche, Tag, Profile, Page } from './types';
import { supabase } from './lib/supabaseClient';

const App: React.FC = () => {
    const { session, profile, users, loading: userLoading, profileError, clearProfileError, addUser, updateUser, deleteUser } = useUsers();
    const { niches, loading: nichesLoading, addNiche, updateNiche, deleteNiche } = useNiches(!!profile);
    const { tags, loading: tagsLoading, addTag, updateTag, deleteTag } = useTags(!!profile);
    const { stories, loading: storiesLoading, error: storiesError, addStory, updateStory, deleteStory, generateAndAddStories } = useUserStories(!!profile);

    const [currentPage, setCurrentPage] = useState<Page>('dashboard');
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    const [loginError, setLoginError] = useState<string | null>(null);

    const handleLogin = async (email: string, password: string) => {
        setIsLoggingIn(true);
        setLoginError(null);
        clearProfileError(); // Clear any previous profile errors before attempting a new login
        try {
            const { error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) throw error;
            // The onAuthStateChange listener in useUsers will handle the rest
        } catch (error: any) {
            setLoginError(error.message);
        } finally {
            setIsLoggingIn(false);
        }
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        setCurrentPage('dashboard');
    };

    const getCombinedLoginError = () => {
        if (loginError) {
            return `Login failed: ${loginError}`;
        }
        if (profileError) {
            return profileError;
        }
        return null;
    };
    
    const combinedLoginError = getCombinedLoginError();

    if (userLoading && !profile) { // Show global loader only on initial auth load
        return (
            <div className="flex items-center justify-center h-screen bg-slate-50">
                <svg className="animate-spin h-12 w-12 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            </div>
        );
    }

    if (!session || !profile) {
        return <LoginPage onLogin={handleLogin} error={combinedLoginError} isLoading={isLoggingIn || userLoading} />;
    }

    const handleAddStory = async (story: NewUserStory) => {
        if (!profile) return;
        await addStory(story, profile.id);
    };

    const handleGenerateStories = async (businessContext: string, niche: Niche) => {
        if (!profile) return false;
        return generateAndAddStories(businessContext, niche, profile.id, tags, addTag);
    };

    const handleAddNiche = async (niche: Omit<Niche, 'id' | 'created_at' | 'created_by'>) => {
        if (!profile) return;
        await addNiche(niche, profile.id);
    };

    const handleAddTag = async (tag: Omit<Tag, 'id' | 'created_at' | 'created_by'>) => {
        if (!profile) return;
        await addTag(tag, profile.id);
    };

    const handleAddUser = async (userData: Omit<Profile, 'id'>, password?: string) => {
        // In a real app, this should be a secure edge function call.
        console.log("Adding user (demo):", userData, password);
        await addUser(userData, password);
    }


    const renderPage = () => {
        switch (currentPage) {
            case 'dashboard':
                return <Dashboard stories={stories} niches={niches} users={users} isLoading={storiesLoading || nichesLoading || userLoading} />;
            case 'stories':
                return <StoryLibrary
                    stories={stories}
                    niches={niches}
                    tags={tags}
                    permissions={profile.permissions}
                    users={users}
                    updateStory={updateStory}
                    deleteStory={deleteStory}
                    isLoading={storiesLoading || nichesLoading || tagsLoading}
                />;
            case 'add':
                if (!profile.permissions.canCreateStory) return <UnauthorizedAccess />;
                return <AddStoryPage
                    addStory={handleAddStory}
                    generateAndAddStories={handleGenerateStories}
                    isLoading={storiesLoading}
                    niches={niches}
                    tags={tags}
                    setCurrentPage={setCurrentPage}
                />;
            case 'manage-niches':
                if (!profile.permissions.canViewNichesAndTags) return <UnauthorizedAccess />;
                return <ManageItemsPage
                    items={niches}
                    itemName="Niche"
                    onAdd={handleAddNiche}
                    onUpdate={updateNiche}
                    onDelete={deleteNiche}
                    permissions={profile.permissions}
                    users={users}
                    isLoading={nichesLoading}
                />;
            case 'manage-tags':
                if (!profile.permissions.canViewNichesAndTags) return <UnauthorizedAccess />;
                return <ManageItemsPage
                    items={tags}
                    itemName="Tag"
                    onAdd={handleAddTag}
                    onUpdate={updateTag}
                    onDelete={deleteTag}
                    permissions={profile.permissions}
                    users={users}
                    isLoading={tagsLoading}
                />;
            case 'manage-users':
                if (!profile.permissions.isAdmin) return <UnauthorizedAccess />;
                return <UserManagementPage
                    users={users}
                    onAddUser={handleAddUser}
                    onUpdateUser={updateUser}
                    onDeleteUser={deleteUser}
                    isLoading={userLoading}
                 />;
            default:
                return <Dashboard stories={stories} niches={niches} users={users} isLoading={storiesLoading || nichesLoading || userLoading} />;
        }
    };

    return (
        <div className="flex h-screen bg-slate-50 font-sans">
            <Sidebar 
                currentPage={currentPage} 
                setCurrentPage={setCurrentPage} 
                currentUser={profile}
                onLogout={handleLogout}
            />
            <main className="flex-1 p-8 overflow-y-auto">
                {renderPage()}
                {storiesError && <div className="fixed bottom-5 right-5 bg-red-500 text-white p-4 rounded-lg shadow-lg animate-fade-in">{storiesError}</div>}
            </main>
        </div>
    );
};

const UnauthorizedAccess: React.FC = () => (
    <div className="flex flex-col items-center justify-center h-full text-center">
        <h1 className="text-4xl font-bold text-red-500">Access Denied</h1>
        <p className="text-slate-600 mt-2">You do not have the necessary permissions to view this page.</p>
    </div>
);


export default App;