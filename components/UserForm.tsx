import React, { useState, useEffect } from 'react';
import { Profile, PermissionSet } from '../types';

const ALL_PERMISSIONS: PermissionSet = {
    canViewStories: true,
    canCreateStory: true,
    canEditStory: true,
    canDeleteStory: true,
    canViewNichesAndTags: true,
    canCreateNicheAndTag: true,
    canEditNicheAndTag: true,
    canDeleteNicheAndTag: true,
    isAdmin: true,
};

const READ_ONLY_PERMISSIONS: PermissionSet = {
    canViewStories: true,
    canCreateStory: false,
    canEditStory: false,
    canDeleteStory: false,
    canViewNichesAndTags: true,
    canCreateNicheAndTag: false,
    canEditNicheAndTag: false,
    canDeleteNicheAndTag: false,
    isAdmin: false,
};


interface UserFormProps {
  onSubmit: (userData: Omit<Profile, 'id'>, password?: string, id?: string) => Promise<void>;
  userToEdit?: Profile | null;
}

const PermissionCheckbox: React.FC<{
  label: string;
  checked: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
}> = ({ label, checked, onChange, disabled }) => (
    <label className="flex items-center space-x-3">
        <input 
            type="checkbox" 
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 disabled:opacity-50"
            checked={checked}
            onChange={onChange}
            disabled={disabled}
        />
        <span className={`text-sm ${disabled ? 'text-slate-400' : 'text-slate-700'}`}>{label}</span>
    </label>
);

const UserForm: React.FC<UserFormProps> = ({ onSubmit, userToEdit }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [permissions, setPermissions] = useState<PermissionSet>(READ_ONLY_PERMISSIONS);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (userToEdit) {
      setEmail(userToEdit.email);
      setPermissions(userToEdit.permissions);
      setPassword(''); 
    } else {
      setEmail('');
      setPassword('');
      setPermissions(READ_ONLY_PERMISSIONS);
    }
  }, [userToEdit]);

  const handlePermissionChange = (perm: keyof PermissionSet) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = e.target.checked;
    setPermissions(prev => {
        if (perm === 'isAdmin' && isChecked) return ALL_PERMISSIONS;
        if (perm === 'isAdmin' && !isChecked) return READ_ONLY_PERMISSIONS;
        
        let newPerms = { ...prev, [perm]: isChecked };
        if (isChecked) {
             if (perm === 'canCreateStory' || perm === 'canEditStory' || perm === 'canDeleteStory') {
                newPerms.canViewStories = true;
            }
             if (perm === 'canCreateNicheAndTag' || perm === 'canEditNicheAndTag' || perm === 'canDeleteNicheAndTag') {
                newPerms.canViewNichesAndTags = true;
            }
        }
        return newPerms;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || (!userToEdit && !password.trim())) {
      alert('Email and password are required for new users.');
      return;
    }
    
    setIsSubmitting(true);
    const userData: Omit<Profile, 'id'> = { email, permissions };
    
    await onSubmit(userData, password.trim() ? password.trim() : undefined, userToEdit?.id);
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-slate-600 mb-1">Email Address</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full bg-slate-50 border border-slate-300 rounded-md px-3 py-2 text-slate-800"
          required
        />
      </div>
       <div>
        <label htmlFor="password" className="block text-sm font-medium text-slate-600 mb-1">
          Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full bg-slate-50 border border-slate-300 rounded-md px-3 py-2 text-slate-800"
          placeholder={userToEdit ? 'Leave blank to keep current password' : ''}
          required={!userToEdit}
        />
      </div>
      
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-slate-800">Permissions</h3>
         <div className="p-4 bg-slate-50 rounded-md border border-slate-200">
            <PermissionCheckbox label="Administrator (Full Access)" checked={permissions.isAdmin} onChange={handlePermissionChange('isAdmin')} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            <div>
                <h4 className="font-semibold text-slate-700 mb-2">Stories</h4>
                <div className="space-y-2">
                    <PermissionCheckbox label="View Stories" checked={permissions.canViewStories} onChange={handlePermissionChange('canViewStories')} disabled={permissions.isAdmin} />
                    <PermissionCheckbox label="Create Stories" checked={permissions.canCreateStory} onChange={handlePermissionChange('canCreateStory')} disabled={permissions.isAdmin} />
                    <PermissionCheckbox label="Edit Stories" checked={permissions.canEditStory} onChange={handlePermissionChange('canEditStory')} disabled={permissions.isAdmin} />
                    <PermissionCheckbox label="Delete Stories" checked={permissions.canDeleteStory} onChange={handlePermissionChange('canDeleteStory')} disabled={permissions.isAdmin} />
                </div>
            </div>
             <div>
                <h4 className="font-semibold text-slate-700 mb-2">Niches & Tags</h4>
                <div className="space-y-2">
                    <PermissionCheckbox label="View Niches/Tags" checked={permissions.canViewNichesAndTags} onChange={handlePermissionChange('canViewNichesAndTags')} disabled={permissions.isAdmin} />
                    <PermissionCheckbox label="Create Niches/Tags" checked={permissions.canCreateNicheAndTag} onChange={handlePermissionChange('canCreateNicheAndTag')} disabled={permissions.isAdmin} />
                    <PermissionCheckbox label="Edit Niches/Tags" checked={permissions.canEditNicheAndTag} onChange={handlePermissionChange('canEditNicheAndTag')} disabled={permissions.isAdmin} />
                    <PermissionCheckbox label="Delete Niches/Tags" checked={permissions.canDeleteNicheAndTag} onChange={handlePermissionChange('canDeleteNicheAndTag')} disabled={permissions.isAdmin} />
                </div>
            </div>
        </div>
      </div>
      
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2 rounded-md text-white bg-indigo-600 hover:bg-indigo-500 font-semibold disabled:bg-indigo-400"
        >
          {isSubmitting ? 'Saving...' : (userToEdit ? 'Save Changes' : 'Create User')}
        </button>
      </div>
    </form>
  );
};

export default UserForm;
