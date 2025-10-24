import React from 'react';
import { HomeIcon, BookOpenIcon, PlusCircleIcon, SparklesIcon, TagIcon, FolderIcon, UsersIcon, ShieldCheckIcon } from './icons';
// FIX: Changed import from non-existent 'User' to the 'User' type alias from types.ts
import { Page, User } from '../types';

interface SidebarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  currentUser: User;
  onLogout: () => void;
}

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
  disabled?: boolean;
}> = ({ icon, label, isActive, onClick, disabled }) => (
  <li
    onClick={!disabled ? onClick : undefined}
    className={`flex items-center p-3 rounded-lg transition-colors ${
        disabled 
        ? 'text-slate-400 cursor-not-allowed'
        : `cursor-pointer ${isActive
            ? 'bg-indigo-100 text-indigo-600 font-bold'
            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`
    }`}
  >
    {icon}
    <span className="ml-4">{label}</span>
  </li>
);

const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, currentUser, onLogout }) => {
  const { permissions } = currentUser;

  return (
    <aside className="w-64 bg-white p-5 border-r border-slate-200 flex flex-col">
      <div className="flex items-center mb-10">
        <SparklesIcon className="w-8 h-8 text-indigo-600" />
        <h1 className="text-2xl font-bold text-slate-800 ml-2">Story.AI</h1>
      </div>
      <nav className="flex-grow">
        <ul className="space-y-2">
          <NavItem
            icon={<HomeIcon className="w-6 h-6" />}
            label="Dashboard"
            isActive={currentPage === 'dashboard'}
            onClick={() => setCurrentPage('dashboard')}
          />
          <NavItem
            icon={<BookOpenIcon className="w-6 h-6" />}
            label="Story Library"
            isActive={currentPage === 'stories'}
            onClick={() => setCurrentPage('stories')}
            disabled={!permissions.canViewStories}
          />
          <NavItem
            icon={<PlusCircleIcon className="w-6 h-6" />}
            label="Add Story"
            isActive={currentPage === 'add'}
            onClick={() => setCurrentPage('add')}
            disabled={!permissions.canCreateStory}
          />
        </ul>
        <hr className="my-6 border-slate-200" />
         <h2 className="px-3 mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">Management</h2>
         <ul className="space-y-2">
            {permissions.isAdmin && (
                <NavItem
                    icon={<UsersIcon className="w-6 h-6" />}
                    label="Users"
                    isActive={currentPage === 'manage-users'}
                    onClick={() => setCurrentPage('manage-users')}
                />
            )}
            <NavItem
                icon={<FolderIcon className="w-6 h-6" />}
                label="Niches"
                isActive={currentPage === 'manage-niches'}
                onClick={() => setCurrentPage('manage-niches')}
                disabled={!permissions.canViewNichesAndTags}
            />
             <NavItem
                icon={<TagIcon className="w-6 h-6" />}
                label="Tags"
                isActive={currentPage === 'manage-tags'}
                onClick={() => setCurrentPage('manage-tags')}
                disabled={!permissions.canViewNichesAndTags}
            />
         </ul>
      </nav>
      
      <div className="mt-auto border-t border-slate-200 pt-4">
          <div className="px-3">
            <p className="text-sm font-semibold text-slate-800 truncate">{currentUser.email}</p>
            <p className="flex items-center text-xs text-slate-500 mt-1">
                <ShieldCheckIcon className="w-4 h-4 mr-1.5 text-green-500" />
                Role: {currentUser.permissions.isAdmin ? 'Administrator' : 'Viewer'}
            </p>
          </div>
          <button
            onClick={onLogout}
            className="w-full mt-4 text-left p-3 rounded-lg text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
              Logout
          </button>
      </div>
    </aside>
  );
};

export default Sidebar;
