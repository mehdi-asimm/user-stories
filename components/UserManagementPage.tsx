import React, { useState } from 'react';
import { Profile } from '../types';
import Modal from './Modal';
import UserForm from './UserForm';
import { PlusIcon, PencilIcon, TrashIcon } from './icons';

interface UserManagementPageProps {
  users: Profile[];
  onAddUser: (userData: Omit<Profile, 'id'>, password?: string) => Promise<void>;
  onUpdateUser: (id: string, userData: Omit<Profile, 'id'>) => Promise<void>;
  onDeleteUser: (id: string) => Promise<void>;
  isLoading: boolean;
}

const LoadingSkeleton: React.FC = () => (
    <div className="space-y-6 animate-pulse">
        <header className="flex justify-between items-center">
            <div className="h-10 bg-slate-200 rounded w-1/3"></div>
            <div className="h-10 bg-slate-200 rounded w-32"></div>
        </header>
        <div className="bg-slate-200 rounded-lg h-96"></div>
    </div>
);

const UserManagementPage: React.FC<UserManagementPageProps> = ({ users, onAddUser, onUpdateUser, onDeleteUser, isLoading }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<Profile | null>(null);

  const handleOpenModal = (user?: Profile) => {
    setUserToEdit(user || null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setUserToEdit(null);
  };

  const handleFormSubmit = async (userData: Omit<Profile, 'id'>, password?: string, id?: string) => {
    if (id) {
      await onUpdateUser(id, userData);
    } else {
      await onAddUser(userData, password);
    }
    handleCloseModal();
  };

  if (isLoading) {
      return <LoadingSkeleton />;
  }

  return (
    <>
      <div className="space-y-6 animate-fade-in">
        <header className="flex justify-between items-center">
          <h1 className="text-4xl font-bold text-slate-900">User Management</h1>
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-4 py-2 rounded-md text-white bg-indigo-600 hover:bg-indigo-500 font-semibold transition-colors"
          >
            <PlusIcon className="w-5 h-5" />
            Add User
          </button>
        </header>

        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Email
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Role
                </th>
                <th scope="col" className="relative px-6 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {users.length > 0 ? (
                users.map(user => (
                  <tr key={user.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{user.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.permissions.isAdmin ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                          {user.permissions.isAdmin ? 'Admin' : 'Viewer'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end items-center gap-4">
                        <button onClick={() => handleOpenModal(user)} className="text-indigo-600 hover:text-indigo-900">
                          <PencilIcon className="w-5 h-5" />
                        </button>
                        <button onClick={() => onDeleteUser(user.id)} className="text-red-600 hover:text-red-900">
                          <TrashIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="px-6 py-10 text-center text-slate-500">
                    No users found. Click "Add User" to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <style>{`
                  @keyframes fade-in {
                      from { opacity: 0; transform: translateY(10px); }
                      to { opacity: 1; transform: translateY(0); }
                  }
                  .animate-fade-in {
                      animation: fade-in 0.4s ease-out forwards;
                  }
              `}</style>
      </div>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={userToEdit ? 'Edit User' : 'Add New User'}>
        <UserForm onSubmit={handleFormSubmit} userToEdit={userToEdit} />
      </Modal>
    </>
  );
};

export default UserManagementPage;
