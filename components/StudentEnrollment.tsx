import React from 'react';
// import { supabase } from '../services/supabaseClient'; // Uncomment if needed

const StudentEnrollment: React.FC = () => {
  return (
    <div className="p-6 md:p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-4">📝 Student Enrollment</h2>
      <p className="text-gray-600">
        Handle the process of enrolling students into various courses and sections.
        Track enrollment status, manage waitlists, and process registration changes.
      </p>
      {/* Add your student enrollment UI here */}
    </div>
  );
};

export default StudentEnrollment;
