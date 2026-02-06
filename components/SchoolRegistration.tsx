import React from 'react';
import { supabase } from '../services/supabaseClient';

const SchoolRegistration: React.FC = () => {
  // Example of using supabase client, replace with actual logic
  React.useEffect(() => {
    const fetchSchools = async () => {
      const { data, error } = await supabase.from('schools').select('*');
      if (error) {
        console.error('Error fetching schools:', error);
      } else {
        console.log('Fetched schools:', data);
      }
    };
    // fetchSchools(); // Uncomment to test Supabase connection
  }, []);

  return (
    <div className="p-6 md:p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-4">🏫 School Registration</h2>
      <p className="text-gray-600">
        This section allows for the registration of new schools into the system.
        Here, you can input all necessary details to onboard a new educational institution.
      </p>
      {/* Add your school registration form and logic here */}
    </div>
  );
};

export default SchoolRegistration;
