import { useState, useEffect, useCallback } from 'react';
import { Profile } from '../types';
import { supabase } from '../lib/supabaseClient';
import { Session } from '@supabase/supabase-js';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const useUsers = () => {
    const [session, setSession] = useState<Session | null>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [users, setUsers] = useState<Profile[]>([]); // All users for admin view
    const [loading, setLoading] = useState(true);
    const [profileError, setProfileError] = useState<string | null>(null);


    const fetchAllUsers = useCallback(async () => {
        try {
            const { data, error } = await supabase.from('profiles').select('*');
            if (error) throw error;
            setUsers(data || []);
        } catch (error) {
            console.error("Error fetching all users:", error);
        }
    }, []);

    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
        });

        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        if (session?.user) {
            const fetchProfile = async () => {
                setLoading(true);
                try {
                    let profileData = null;
                    for (let i = 0; i < 5; i++) {
                        const { data, error } = await supabase
                            .from('profiles')
                            .select('*')
                            .eq('id', session.user.id)
                            .single();

                        if (data) {
                            profileData = data;
                            break;
                        }
                        if (error && error.code !== 'PGRST116') {
                            console.error("Error fetching profile, stopping retry:", error);
                            break;
                        }
                        await sleep(500);
                    }

                    if (profileData) {
                        setProfile(profileData);
                        if (profileData.permissions.isAdmin) {
                            await fetchAllUsers();
                        }
                    } else {
                        console.error("Failed to fetch profile after multiple attempts. This likely means the DB trigger failed.");
                        setProfile(null);
                        setProfileError("Login successful, but failed to load user profile. This is likely a database setup issue. Please follow the setup instructions to reset your user and tables.");
                        await supabase.auth.signOut();
                    }
                } finally {
                    setLoading(false);
                }
            };
            fetchProfile();
        } else {
            setProfile(null);
            setUsers([]);
            setLoading(false);
        }
    }, [session, fetchAllUsers]);

    const addUser = async (userData: Omit<Profile, 'id'>, password?: string) => {
        // This should be an edge function for security.
        // The client-side approach is for demonstration only.
        try {
             const { data: { user }, error: authError } = await supabase.auth.signUp({
                email: userData.email,
                password: password!,
             });
             if(authError) throw authError;
             if(!user) throw new Error("User not created");

             const { error: profileError } = await supabase
                .from('profiles')
                .update({ permissions: userData.permissions })
                .eq('id', user.id);

            if(profileError) throw profileError;
            
            await fetchAllUsers();

        } catch(error) {
            console.error("Error adding user:", error);
            alert("Error adding user. Check console for details.");
        }
    };
    
    const updateUser = async (id: string, updatedData: Omit<Profile, 'id'>) => {
        try {
            const { error } = await supabase
                .from('profiles')
                .update({ email: updatedData.email, permissions: updatedData.permissions })
                .eq('id', id);
            if(error) throw error;
            await fetchAllUsers(); // Refresh list
        } catch(error) {
             console.error("Error updating user:", error);
        }
    };

    const deleteUser = async (id: string) => {
        if (!profile?.permissions.isAdmin) {
            alert("Only admins can delete users.");
            return;
        }

        if (window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
            try {
                const { error } = await supabase.functions.invoke('delete-user', {
                    body: { user_id: id },
                });

                if (error) {
                    throw new Error(`Function error: ${error.message}`);
                }

                await fetchAllUsers(); // Refresh the user list
            } catch (error) {
                console.error("Error deleting user:", error);
                alert(`Error deleting user: ${error.message}`);
            }
        }
    };

    const clearProfileError = () => {
        setProfileError(null);
    };

    return {
        session,
        profile,
        users,
        loading,
        profileError,
        addUser,
        updateUser,
        deleteUser,
        clearProfileError, // Expose the clearer function
    };
};