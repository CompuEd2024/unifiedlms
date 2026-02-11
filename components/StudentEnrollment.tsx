import React, { useState } from 'react';
import { supabase } from '../services/supabaseClient';

const StudentEnrollment: React.FC = () => {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    oen: '',
    email: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const { error } = await supabase
        .from('profiles')
        .insert([
          { 
            ...formData, 
            role: 'student',
            // Note: school_id could be added here if you have a way to select it
          }
        ]);

      if (error) throw error;

      setMessage({ type: 'success', text: 'Student profile created successfully!' });
      setFormData({ first_name: '', last_name: '', oen: '', email: '' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to create student.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-2xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-black text-gray-900 flex items-center gap-3">
          <span className="bg-blue-600 text-white p-2 rounded-lg text-xl">👤</span>
          Register New Student
        </h2>
        <p className="text-gray-500 mt-2">Create a permanent academic profile and OEN record.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-white border border-gray-200 p-8 rounded-2xl shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">First Name</label>
            <input
              required
              type="text"
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              value={formData.first_name}
              onChange={(e) => setFormData({...formData, first_name: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Last Name</label>
            <input
              required
              type="text"
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              value={formData.last_name}
              onChange={(e) => setFormData({...formData, last_name: e.target.value})}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">OEN (Ontario Education Number)</label>
          <input
            required
            type="text"
            placeholder="9 digits"
            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.oen}
            onChange={(e) => setFormData({...formData, oen: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
          <input
            required
            type="email"
            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-200 disabled:opacity-50"
        >
          {loading ? 'Registering...' : 'Create Student Profile'}
        </button>

        {message && (
          <div className={`p-4 rounded-xl text-sm font-bold ${
            message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message.text}
          </div>
        )}
      </form>
    </div>
  );
};

export default StudentEnrollment;