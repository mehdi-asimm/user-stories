import React, { useState, useRef, useEffect } from 'react';
import { ChevronDownIcon } from './icons';

interface Option {
  id: string | number;
  name: string;
}

interface MultiSelectDropdownProps {
  label: string;
  options: Option[];
  selectedOptions: string[]; // Stores array of IDs
  onSelectionChange: (selected: string[]) => void;
}

const MultiSelectDropdown: React.FC<MultiSelectDropdownProps> = ({ label, options, selectedOptions, onSelectionChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleOptionToggle = (optionId: string | number) => {
    const idAsString = String(optionId);
    const newSelection = selectedOptions.includes(idAsString)
      ? selectedOptions.filter(id => id !== idAsString)
      : [...selectedOptions, idAsString];
    onSelectionChange(newSelection);
  };

  const buttonLabel = selectedOptions.length > 0 ? `${label} (${selectedOptions.length})` : label;

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium bg-slate-50 text-slate-800 border border-slate-300 rounded-md hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-indigo-500 transition-colors"
      >
        <span>{buttonLabel}</span>
        <ChevronDownIcon className={`w-5 h-5 ml-2 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-10 mt-2 w-full bg-white rounded-md shadow-lg border border-slate-200 max-h-60 overflow-y-auto">
          <ul className="py-1">
            {options.map(option => (
              <li key={option.id}>
                <label className="flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 cursor-pointer">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    checked={selectedOptions.includes(String(option.id))}
                    onChange={() => handleOptionToggle(option.id)}
                  />
                  <span className="ml-3">{option.name}</span>
                </label>
              </li>
            ))}
             {options.length === 0 && (
                <li className="px-4 py-2 text-sm text-slate-500">No options available.</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default MultiSelectDropdown;