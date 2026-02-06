import React from 'react';
// import { supabase } from '../services/supabaseClient'; // Uncomment if needed

const CourseSections: React.FC = () => {
  return (
    <div className="p-6 md:p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-4">📚 Course Sections</h2>
      <p className="text-gray-600">
        Define and manage course offerings, create new sections, assign instructors,
        and set capacity limits for each course.
      </p>
      {/* Add your course section management UI here */}
    </div>
  );
};

export default CourseSections;
