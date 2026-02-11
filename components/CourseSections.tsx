import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';

const CourseSections: React.FC = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Fetch data for the dropdowns
  useEffect(() => {
    const fetchData = async () => {
      // Fetch courses
      const { data: courseData } = await supabase
        .from('courses')
        .select('id, course_name, course_code');
      if (courseData) setCourses(courseData);

      // Fetch profiles where role is 'teacher'
      const { data: teacherData } = await supabase
        .from('profiles')
        .select('id, first_name, last_name')
        .eq('role', 'teacher');
      if (teacherData) setTeachers(teacherData);
    };
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);

    const { error } = await supabase
      .from('course_sections')
      .insert([
        {
          course_id: formData.get('course_id'),
          teacher_id: formData.get('teacher_id'),
          section_code: formData.get('section_code'),
          semester: formData.get('semester'),
          max_capacity: parseInt(formData.get('max_capacity') as string) || 30,
        }
      ]);

    if (error) {
      setMessage({ type: 'error', text: `Database Error: ${error.message}` });
    } else {
      setMessage({ type: 'success', text: 'Course section created successfully!' });
      (e.target as HTMLFormElement).reset();
    }
    setLoading(false);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto bg-white shadow-lg rounded-xl mt-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
        📚 Manage Course Sections
      </h2>
      
      {message && (
        <div className={`p-4 mb-6 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Course Dropdown */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Select Course *</label>
          <select name="course_id" required className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none">
            <option value="">-- Select Course --</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>
                {course.course_name} ({course.course_code})
              </option>
            ))}
          </select>
        </div>

        {/* Teacher Dropdown */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Assign Teacher *</label>
          <select name="teacher_id" required className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none">
            <option value="">-- Select Teacher --</option>
            {teachers.map(teacher => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.first_name} {teacher.last_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Section Code *</label>
          <input name="section_code" required className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="e.g., SEC-001" />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Semester</label>
          <input name="semester" className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="e.g., Winter 2026" />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Max Capacity</label>
          <input name="max_capacity" type="number" defaultValue="30" className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none" />
        </div>

        <div className="md:col-span-2 flex justify-end pt-4">
          <button 
            type="submit" 
            disabled={loading}
            className="w-full md:w-auto px-10 bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-400"
          >
            {loading ? 'Creating...' : 'Create Section'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CourseSections;