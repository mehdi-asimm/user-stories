import React, { useState } from 'react';
import { PencilIcon, TrashIcon, PlusIcon } from './icons';
import Modal from './Modal';
import { PermissionSet, Profile } from '../types';

interface Item {
  id: number;
  name: string;
  created_by: string;
}

interface ManageItemsPageProps {
  items: Item[];
  itemName: string;
  permissions: PermissionSet;
  users: Profile[];
  onAdd: (itemData: { name: string }) => Promise<void>;
  onUpdate: (id: number, itemData: { name: string }) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  isLoading: boolean;
}

const ItemForm: React.FC<{
  onSubmit: (name: string) => void;
  itemToEdit?: Item | null;
  itemName: string;
}> = ({ onSubmit, itemToEdit, itemName }) => {
  const [name, setName] = useState(itemToEdit?.name || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit(name.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="itemName" className="block text-sm font-medium text-slate-600 mb-1">{itemName} Name</label>
        <input
          id="itemName"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full bg-slate-50 border border-slate-300 rounded-md px-3 py-2 text-slate-800 placeholder-slate-400 focus:ring-indigo-500 focus:border-indigo-500 transition"
          required
        />
      </div>
      <div className="flex justify-end">
        <button
          type="submit"
          className="px-6 py-2 rounded-md text-white bg-indigo-600 hover:bg-indigo-500 font-semibold transition-colors"
        >
          {itemToEdit ? 'Save Changes' : `Create ${itemName}`}
        </button>
      </div>
    </form>
  );
};

const LoadingSkeleton: React.FC<{ itemName: string }> = ({ itemName }) => (
    <div className="space-y-6 animate-pulse">
        <header className="flex justify-between items-center">
            <div className="h-10 bg-slate-200 rounded w-1/3"></div>
            <div className="h-10 bg-slate-200 rounded w-32"></div>
        </header>
        <div className="bg-slate-200 rounded-lg h-96"></div>
    </div>
);


const ManageItemsPage: React.FC<ManageItemsPageProps> = ({ items, itemName, permissions, users, onAdd, onUpdate, onDelete, isLoading }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemToEdit, setItemToEdit] = useState<Item | null>(null);
  
  const userMap = new Map(users.map(u => [u.id, u.email]));

  const handleOpenModal = (item?: Item) => {
    setItemToEdit(item || null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setItemToEdit(null);
  };

  const handleFormSubmit = async (name: string) => {
    if (itemToEdit) {
      await onUpdate(itemToEdit.id, { name });
    } else {
      await onAdd({ name });
    }
    handleCloseModal();
  };

  if (isLoading) {
      return <LoadingSkeleton itemName={itemName} />;
  }

  return (
    <>
      <div className="space-y-6 animate-fade-in">
        <header className="flex justify-between items-center">
          <h1 className="text-4xl font-bold text-slate-900">Manage {itemName}s</h1>
          {permissions.canCreateNicheAndTag && (
            <button
              onClick={() => handleOpenModal()}
              className="flex items-center gap-2 px-4 py-2 rounded-md text-white bg-indigo-600 hover:bg-indigo-500 font-semibold transition-colors"
            >
              <PlusIcon className="w-5 h-5" />
              Add {itemName}
            </button>
          )}
        </header>

        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Name
                </th>
                 <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Created By
                </th>
                <th scope="col" className="relative px-6 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {items.map(item => (
                <tr key={item.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{item.name}</td>
                   <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{userMap.get(item.created_by) || 'Unknown'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end items-center gap-4">
                      {permissions.canEditNicheAndTag && (
                          <button onClick={() => handleOpenModal(item)} className="text-indigo-600 hover:text-indigo-900">
                              <PencilIcon className="w-5 h-5"/>
                          </button>
                      )}
                      {permissions.canDeleteNicheAndTag && (
                          <button onClick={() => onDelete(item.id)} className="text-red-600 hover:text-red-900">
                              <TrashIcon className="w-5 h-5"/>
                          </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                  <tr>
                      <td colSpan={3} className="text-center py-10 text-slate-500">No {itemName.toLowerCase()}s found.</td>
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
      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={itemToEdit ? `Edit ${itemName}` : `Add New ${itemName}`}>
        <ItemForm onSubmit={handleFormSubmit} itemToEdit={itemToEdit} itemName={itemName} />
      </Modal>
    </>
  );
};

export default ManageItemsPage;
