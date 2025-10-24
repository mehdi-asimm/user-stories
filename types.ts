
export interface PermissionSet {
  canViewStories: boolean;
  canCreateStory: boolean;
  canEditStory: boolean;
  canDeleteStory: boolean;
  canViewNichesAndTags: boolean;
  canCreateNicheAndTag: boolean;
  canEditNicheAndTag: boolean;
  canDeleteNicheAndTag: boolean;
  isAdmin: boolean;
}

// Represents the public.profiles table
export interface Profile {
  id: string; // Corresponds to auth.users.id (UUID)
  email: string;
  permissions: PermissionSet;
}

// FIX: Alias Profile as User for components that use the 'User' type name.
export type User = Profile;

export interface Niche {
    id: number;
    created_at: string;
    name: string;
    created_by: string; // user profile.id (UUID)
}

export interface Tag {
    id: number;
    created_at: string;
    name: string;
    created_by: string; // user profile.id (UUID)
}

export interface UserStory {
  id: number;
  created_at: string;
  story_text: string;
  acceptance_criteria: string[];
  created_by: string; // user profile.id (UUID)
  // These are added after fetching and processing the data
  niches: Niche[];
  tags: Tag[];
}

// Type for creating a new story, before it has an ID or relational data
export type NewUserStory = {
  story_text: string;
  acceptance_criteria: string[];
  nicheIds: number[];
  tagIds: number[];
}

// FIX: Export Page type from a central location.
export type Page = 'dashboard' | 'stories' | 'add' | 'manage-niches' | 'manage-tags' | 'manage-users';
