import React, { useState, useEffect, useCallback } from 'react';
import { Profile } from '../types';
import { searchStudents } from '../services/studentService';
import { debounce } from '../utils/debounce';

interface StudentLookupProps {
  onSelectStudent: (student: Profile | null) => void;
  initialStudent: Profile | null;
}

const StudentLookup: React.FC<StudentLookupProps> = ({ onSelectStudent, initialStudent }) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [searchResults, setSearchResults] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedStudent, setSelectedStudent] = useState<Profile | null>(initialStudent);
  const [showResults, setShowResults] = useState<boolean>(false);

  // Function to perform the actual search
  const performSearch = useCallback(async (query: string) => {
    setIsLoading(true);
    const results = await searchStudents(query);
    if (results) {
      setSearchResults(results);
      setShowResults(true); // Ensure dropdown is visible if there are results
    } else {
      setSearchResults([]);
      setShowResults(false);
    }
    setIsLoading(false);
  }, []);

  // Debounced version of the search function
  const debouncedSearch = useCallback(debounce(performSearch, 500), [performSearch]);

  useEffect(() => {
    // Only trigger search if there's a searchTerm and no student is selected
    // or if the searchTerm becomes empty after typing something and no student is selected
    if (searchTerm.trim().length > 0 && selectedStudent === null) {
      debouncedSearch(searchTerm);
    } else if (searchTerm.trim().length === 0 && selectedStudent === null && showResults) {
        // If search term is cleared, clear results but keep dropdown potentially open if focus remains
        setSearchResults([]);
    } else if (searchTerm.trim().length === 0 && selectedStudent === null && !showResults) {
        setSearchResults([]);
    }
  }, [searchTerm, debouncedSearch, selectedStudent, showResults]);

  useEffect(() => {
    setSelectedStudent(initialStudent);
    if (initialStudent) {
      setSearchTerm(`${initialStudent.first_name} ${initialStudent.last_name} (OEN: ${initialStudent.oen})`);
      setShowResults(false);
    } else {
      setSearchTerm('');
    }
  }, [initialStudent]);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchTerm(value);
    setSelectedStudent(null); // Clear selected student when search term changes
    onSelectStudent(null); // Notify parent that student is deselected
    if (value.trim().length === 0) {
      // If the search input is cleared, clear results and hide dropdown immediately
      setSearchResults([]);
      setShowResults(false);
    }
  };

  const handleSelect = (student: Profile) => {
    setSelectedStudent(student);
    setSearchTerm(`${student.first_name} ${student.last_name} (OEN: ${student.oen})`);
    onSelectStudent(student);
    setSearchResults([]); // Clear results after selection
    setShowResults(false); // Hide results after selection
  };

  const handleInputBlur = () => {
    // Delay hiding results to allow click on a result item
    setTimeout(() => setShowResults(false), 150);
  };

  const handleInputFocus = () => {
    setShowResults(true); // Always show the dropdown container on focus
    // If the input is empty or has a search term, trigger a search to populate/repopulate results
    if (searchTerm.trim().length === 0 && selectedStudent === null) {
      debouncedSearch(''); // Fetch default students when input is empty and focused
    } else if (searchTerm.trim().length > 0) {
      debouncedSearch(searchTerm);
    }
  };

  return (
    <div className="relative">
      <label htmlFor="student-lookup" className="block text-sm font-medium text-gray-700 mb-1">
        Student Lookup <span className="text-red-500">*</span>
      </label>
      <input
        id="student-lookup"
        type="text"
        placeholder="Search student by first name"
        value={searchTerm}
        onChange={handleSearchChange}
        onFocus={handleInputFocus}
        onBlur={handleInputBlur}
        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        required
      />
      {isLoading && showResults && (searchTerm.trim().length > 0 || selectedStudent === null) && (
        <div className="absolute z-10 w-full bg-white shadow-lg rounded-b-md text-center py-2 text-sm text-gray-500">
          Loading...
        </div>
      )}
      {!isLoading && showResults && searchResults.length > 0 && (
        <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-b-md shadow-lg max-h-[11rem] overflow-y-auto">
          {searchResults.map((student) => (
            <li
              key={student.id}
              className="px-4 py-2 cursor-pointer hover:bg-blue-50 text-gray-800 text-sm"
              onMouseDown={() => handleSelect(student)} // Use onMouseDown to prevent blur from firing first
            >
              {student.first_name} {student.last_name} (OEN: {student.oen})
            </li>
          ))}
        </ul>
      )}
      {!isLoading && showResults && searchResults.length === 0 && searchTerm.trim().length > 0 && (
        <div className="absolute z-10 w-full bg-white shadow-lg rounded-b-md text-center py-2 text-sm text-gray-500">
          No students found.
        </div>
      )}
      {!isLoading && showResults && searchResults.length === 0 && searchTerm.trim().length === 0 && selectedStudent === null && (
        <div className="absolute z-10 w-full bg-white shadow-lg rounded-b-md text-center py-2 text-sm text-gray-500">
          Start typing to search or select from available.
        </div>
      )}
      {selectedStudent && (
        <input type="hidden" name="student_id" value={selectedStudent.id} required />
      )}
    </div>
  );
};

export default StudentLookup;