import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';

const StudentProfiles: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [schools, setSchools] = useState<any[]>([]);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Fetch schools so we can link the profile to a school_id
  useEffect(() => {
    const fetchSchools = async () => {
      const { data } = await supabase.from('schools').select('id, name');
      if (data) setSchools(data);
    };
    fetchSchools();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    
    const { error } = await supabase
      .from('profiles')
      .insert([
        {
          first_name: formData.get('first_name'),
          last_name: formData.get('last_name'),
          email: formData.get('email'),
          oen: formData.get('oen'), // Ontario Education Number
          date_of_birth: formData.get('dob'),
          gender: formData.get('gender'),
          role: 'student', // Hardcoded as 'student' for this form
          school_id: formData.get('school_id') || null,
        }
      ]);

    if (error) {
      setMessage({ type: 'error', text: `Error: ${error.message}` });
    } else {
      setMessage({ type: 'success', text: 'Student profile created successfully!' });
      (e.target as HTMLFormElement).reset();
    }
    setLoading(false);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto bg-white shadow-lg rounded-xl mt-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
        🧑‍🎓 Register New Student
      </h2>
      
      {message && (
        <div className={`p-4 mb-6 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700">First Name *</label>
          <input name="first_name" required className="mt-1 w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none" />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700">Last Name *</label>
          <input name="last_name" required className="mt-1 w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none" />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700">Email (Unique) *</label>
          <input name="email" type="email" required className="mt-1 w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none" />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700">OEN (Student ID) *</label>
          <input name="oen" required className="mt-1 w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Unique OEN number" />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700">Date of Birth</label>
          <input name="dob" type="date" className="mt-1 w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none" />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700">Gender *</label>
          <select name="gender" required className="mt-1 w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none">
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-gray-700">Assign to School</label>
          <select name="school_id" className="mt-1 w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none">
            <option value="">Select a School (Optional)</option>
            {schools.map(school => (
              <option key={school.id} value={school.id}>{school.name}</option>
            ))}
          </select>
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className="md:col-span-2 bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-400"
        >
          {loading ? 'Creating Profile...' : 'Save Student Profile'}
        </button>
      </form>
    </div>
  );
};

export default StudentProfiles;