import React, { useState, useEffect, useCallback, useRef } from 'react';
import { debounce } from '../utils/debounce';

interface SearchBarProps<T> {
  placeholder: string;
  onSearch: (query: string) => Promise<T[]>;
  onSelect: (item: T | null) => void;
  displayKey: (item: T) => string;
  selectedItem: T | null;
}

const SearchBar = <T,>({
  placeholder,
  onSearch,
  onSelect,
  displayKey,
  selectedItem,
}: SearchBarProps<T>) => {
  const [searchTerm, setSearchTerm] = useState<string>(selectedItem ? displayKey(selectedItem) : '');
  const [searchResults, setSearchResults] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showResults, setShowResults] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Update internal search term if selectedItem changes from parent
  useEffect(() => {
    if (selectedItem) {
      setSearchTerm(displayKey(selectedItem));
      setShowResults(false);
    } else {
      setSearchTerm('');
    }
  }, [selectedItem, displayKey]);

  const performSearch = useCallback(async (query: string) => {
    setIsLoading(true);
    try {
      const results = await onSearch(query);
      setSearchResults(results);
      setShowResults(true);
    } catch (error) {
      console.error('Search failed:', error);
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [onSearch]);

  const debouncedSearch = useCallback(debounce(performSearch, 300), [performSearch]);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchTerm(value);
    onSelect(null); // Clear selected item when input changes
    if (value.trim().length > 0) {
      debouncedSearch(value);
    } else {
      setSearchResults([]);
      setShowResults(false);
    }
  };

  const handleSelectResult = (item: T) => {
    setSearchTerm(displayKey(item));
    onSelect(item);
    setSearchResults([]);
    setShowResults(false);
  };

  const handleClearSelection = () => {
    setSearchTerm('');
    onSelect(null);
    setSearchResults([]);
    setShowResults(false);
    inputRef.current?.focus();
  };

  const handleFocus = () => {
    setShowResults(true);
    if (searchTerm.trim() === '' && !selectedItem) {
      debouncedSearch(''); // Fetch default suggestions if input is empty and nothing is selected
    } else if (searchTerm.trim().length > 0 && !selectedItem) {
      debouncedSearch(searchTerm); // Re-run search if there's a term but no selection
    }
  };

  const handleBlur = () => {
    // Delay hiding results to allow click on a result item
    setTimeout(() => setShowResults(false), 150);
    // If there's a selected item, revert search term to its display value
    if (selectedItem) {
        setSearchTerm(displayKey(selectedItem));
    } else if (searchTerm.trim().length > 0 && searchResults.length === 0 && !isLoading) {
        // If nothing was found and input is not empty, clear it on blur
        setSearchTerm('');
        onSelect(null);
    }
  };

  return (
    <div className="relative">
      <div className="flex items-center border border-gray-300 rounded-md shadow-sm focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 transition-all duration-200">
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={searchTerm}
          onChange={handleSearchChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          className="flex-1 block w-full px-3 py-2 bg-transparent focus:outline-none sm:text-sm"
          aria-autocomplete="list"
          aria-controls="search-results-list"
          autoComplete="off"
        />
        {selectedItem && (
          <button
            type="button"
            onClick={handleClearSelection}
            className="p-2 text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-full"
            aria-label="Clear selection"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </button>
        )}
      </div>

      {showResults && (isLoading || searchResults.length > 0 || searchTerm.trim().length > 0) && (
        <ul
          id="search-results-list"
          role="listbox"
          className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto"
        >
          {isLoading ? (
            <li className="px-4 py-2 text-gray-500 text-sm text-center">Loading...</li>
          ) : searchResults.length > 0 ? (
            searchResults.map((item, index) => (
              <li
                key={index} // Consider using a unique ID from item if available for better performance
                role="option"
                aria-selected={displayKey(item) === searchTerm}
                className="px-4 py-2 cursor-pointer hover:bg-indigo-50 text-gray-800 text-sm"
                onMouseDown={() => handleSelectResult(item)} // Use onMouseDown to prevent blur
              >
                {displayKey(item)}
              </li>
            ))
          ) : searchTerm.trim().length > 0 ? (
            <li className="px-4 py-2 text-gray-500 text-sm text-center">No results found.</li>
          ) : (
            <li className="px-4 py-2 text-gray-500 text-sm text-center">Start typing to search.</li>
          )}
        </ul>
      )}
    </div>
  );
};

export default SearchBar;