import React, { useState, useEffect, useCallback } from 'react';
import { debounce } from '../utils/debounce';

interface AutocompleteInputProps {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fetchSuggestions: (query: string) => Promise<string[]>;
  placeholder?: string;
  required?: boolean;
}

const AutocompleteInput: React.FC<AutocompleteInputProps> = ({
  label,
  name,
  value,
  onChange,
  fetchSuggestions,
  placeholder = '',
  required = false,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>(value);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);

  useEffect(() => {
    setSearchTerm(value); // Keep internal state in sync with parent value
  }, [value]);

  const performSearch = useCallback(async (query: string) => {
    setIsLoading(true);
    const fetchedSuggestions = await fetchSuggestions(query);
    setSuggestions(fetchedSuggestions);
    setIsLoading(false);
    setShowSuggestions(true);
  }, [fetchSuggestions]);

  const debouncedSearch = useCallback(debounce(performSearch, 300), [performSearch]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setSearchTerm(newValue);
    onChange(e); // Propagate change to parent immediately
    if (newValue.trim().length > 0) {
      debouncedSearch(newValue);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSelectSuggestion = (suggestion: string) => {
    setSearchTerm(suggestion);
    // Create a synthetic event to pass to the parent's onChange handler
    const syntheticEvent = {
      target: {
        name,
        value: suggestion,
        type: 'text', // Assuming text type for this input
      },
      currentTarget: {
        name,
        value: suggestion,
        type: 'text',
      },
      // Add other properties that might be expected in a real event if necessary
    } as React.ChangeEvent<HTMLInputElement>;
    onChange(syntheticEvent);
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const handleInputFocus = () => {
    setShowSuggestions(true); // Always show the dropdown container on focus
    if (searchTerm.trim().length === 0) {
      debouncedSearch(''); // Fetch default suggestions when input is empty and focused
    } else if (searchTerm.trim().length > 0) {
      debouncedSearch(searchTerm); // Re-fetch based on current search term
    }
  };

  const handleInputBlur = () => {
    // Delay hiding to allow click on a suggestion item
    setTimeout(() => setShowSuggestions(false), 150);
  };

  return (
    <div className="relative">
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        type="text"
        id={name}
        name={name}
        value={searchTerm}
        onChange={handleInputChange}
        onFocus={handleInputFocus}
        onBlur={handleInputBlur}
        placeholder={placeholder}
        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        required={required}
        autoComplete="off"
      />
      {isLoading && showSuggestions && (searchTerm.trim().length > 0 || value.trim().length === 0) && (
        <div className="absolute z-20 w-full bg-white shadow-lg rounded-b-md text-center py-2 text-sm text-gray-500">
          Loading suggestions...
        </div>
      )}
      {!isLoading && showSuggestions && suggestions.length > 0 && (
        <ul className="absolute z-20 w-full bg-white border border-gray-300 rounded-b-md shadow-lg max-h-[11rem] overflow-y-auto">
          {suggestions.map((suggestion, index) => (
            <li
              key={index}
              className="px-4 py-2 cursor-pointer hover:bg-blue-50 text-gray-800 text-sm"
              onMouseDown={() => handleSelectSuggestion(suggestion)} // Use onMouseDown to prevent blur from firing first
            >
              {suggestion}
            </li>
          ))}
        </ul>
      )}
      {!isLoading && showSuggestions && suggestions.length === 0 && searchTerm.trim().length > 0 && (
        <div className="absolute z-20 w-full bg-white shadow-lg rounded-b-md text-center py-2 text-sm text-gray-500">
          No suggestions found.
        </div>
      )}
      {!isLoading && showSuggestions && suggestions.length === 0 && searchTerm.trim().length === 0 && value.trim().length === 0 && (
        <div className="absolute z-20 w-full bg-white shadow-lg rounded-b-md text-center py-2 text-sm text-gray-500">
          Start typing to search or select from available.
        </div>
      )}
    </div>
  );
};

export default AutocompleteInput;