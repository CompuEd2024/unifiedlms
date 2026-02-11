import React, { useState, useCallback } from 'react';
import { supabase } from '../services/supabaseClient'; 
import { Profile, Course, EnrollmentStatus } from '../types';
import SearchBar from './SearchBar';

const EnrollmentForm: React.FC = () => {
  const [selectedStudent, setSelectedStudent] = useState<Profile | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [status, setStatus] = useState<EnrollmentStatus>(EnrollmentStatus.PENDING);
  const [submissionMessage, setSubmissionMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchStudents = useCallback(async (query: string): Promise<Profile[]> => {
    let queryBuilder = supabase
      .from('profiles')
      .select('id, first_name, last_name, oen, role')
      .eq('role', 'student');

    if (query.trim() !== '') {
      queryBuilder = queryBuilder.or(`first_name.ilike.%${query}%,last_name.ilike.%${query}%,oen.ilike.%${query}%`);
    }

    const { data, error } = await queryBuilder
      .order('last_name', { ascending: true })
      .limit(10);

    if (error) {
      console.error('Error fetching students:', error.message);
      return [];
    }
    return data as Profile[];
  }, []);

  const fetchCourses = useCallback(async (query: string): Promise<Course[]> => {
    let queryBuilder = supabase
      .from('courses')
      .select('id, course_name, course_code');

    if (query.trim() !== '') {
      queryBuilder = queryBuilder.ilike('course_name', `%${query}%`)
        .or(`course_code.ilike.%${query}%`);
    }

    const { data, error } = await queryBuilder
      .order('course_name', { ascending: true })
      .limit(10);

    if (error) {
      console.error('Error fetching courses:', error.message);
      return [];
    }
    return data as Course[];
  }, []);

  const handleEnrollmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedStudent || !selectedCourse) {
      setSubmissionMessage('Error: Please select both a student and a course.');
      return;
    }

    setIsSubmitting(true);
    setSubmissionMessage(null);

    try {
      const { error } = await supabase
        .from('enrollments')
        .insert([
          {
            student_id: selectedStudent.id,
            course_id: selectedCourse.id,
            status: status,
          },
        ]);

      if (error) {
        setSubmissionMessage(`Error enrolling student: ${error.message}`);
      } else {
        setSubmissionMessage('Student enrolled successfully!');
        setSelectedStudent(null);
        setSelectedCourse(null);
        setStatus(EnrollmentStatus.PENDING);
      }
    } catch (err: any) {
      setSubmissionMessage(`An unexpected error occurred: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white shadow-lg rounded-xl p-6 sm:p-8 w-full max-w-md md:max-w-lg lg:max-w-xl mx-auto space-y-6">
      <h1 className="text-3xl font-extrabold text-gray-800 text-center mb-6">Course Enrollment</h1>

      <form onSubmit={handleEnrollmentSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">
            1. Search Student (By Name or OEN)
          </label>
          <SearchBar<Profile>
            placeholder="Start typing student name..."
            onSearch={fetchStudents}
            onSelect={setSelectedStudent}
            displayKey={(student) => `${student.first_name} ${student.last_name} (${student.oen || 'No OEN'})`}
            selectedItem={selectedStudent}
          />
          {selectedStudent && (
            <p className="mt-2 text-sm text-indigo-600 font-medium italic">
              Ready to enroll: {selectedStudent.first_name} {selectedStudent.last_name}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">
            2. Search Course (By Name or Code)
          </label>
          <SearchBar<Course>
            placeholder="Search ENG4U, MHF4U, etc..."
            onSearch={fetchCourses}
            onSelect={setSelectedCourse}
            displayKey={(course) => `${course.course_name} (${course.course_code})`}
            selectedItem={selectedCourse}
          />
          {selectedCourse && (
            <p className="mt-2 text-sm text-indigo-600 font-medium italic">
              Selected: {selectedCourse.course_name}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">
            3. Enrollment Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as EnrollmentStatus)}
            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 bg-white capitalize"
          >
            {Object.values(EnrollmentStatus).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className={`w-full px-5 py-4 text-lg font-bold rounded-md transition-all duration-300 shadow-md
            ${!selectedStudent || !selectedCourse || isSubmitting
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white active:scale-95'
            }`}
          disabled={!selectedStudent || !selectedCourse || isSubmitting}
        >
          {isSubmitting ? 'Processing...' : 'Confirm Course Enrollment'}
        </button>
      </form>

      {submissionMessage && (
        <div className={`mt-4 p-4 rounded-md text-sm font-medium border ${
          submissionMessage.startsWith('Error') ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200'
        }`}>
          {submissionMessage}
        </div>
      )}
    </div>
  );
};

export default EnrollmentForm;