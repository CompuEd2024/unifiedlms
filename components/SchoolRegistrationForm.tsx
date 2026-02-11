import React, { useState, useCallback } from 'react';
import { supabase } from '../services/supabaseClient';

interface SchoolFormData {
  school_name: string;
  address: string;
  contact_email: string;
}

const SchoolRegistrationForm: React.FC = () => {
  const [formData, setFormData] = useState<SchoolFormData>({
    school_name: '',
    address: '',
    contact_email: '',
  });

  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  const validateForm = (): boolean => {
    if (!formData.school_name.trim()) {
      setSubmissionError('School name is required.');
      return false;
    }
    if (!formData.contact_email.trim() || !/\S+@\S+\.\S+/.test(formData.contact_email)) {
      setSubmissionError('Valid contact email is required.');
      return false;
    }
    return true;
  };

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmissionStatus('loading');
    setSubmissionError(null);
    setSuccessMessage(null);

    if (!validateForm()) {
      setSubmissionStatus('error');
      return;
    }

    try {
      // Map form fields to match your Supabase columns exactly
      const { error } = await supabase.from('schools').insert([
        {
          name: formData.school_name,
          address: formData.address,
          contact_email: formData.contact_email
        }
      ]);

      if (error) throw error;

      setSubmissionStatus('success');
      setSuccessMessage('School registered successfully!');
      setFormData({
        school_name: '',
        address: '',
        contact_email: '',
      });
    } catch (error: any) {
      setSubmissionStatus('error');
      setSubmissionError(error.message || 'An unexpected error occurred.');
    }
  }, [formData]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-2xl">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-8 text-center">
          🏫 Register a New School
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label htmlFor="school_name" className="block text-sm font-medium text-gray-700 mb-1">
                School Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="school_name"
                name="school_name"
                value={formData.school_name}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                required
              />
            </div>

            <div>
              <label htmlFor="contact_email" className="block text-sm font-medium text-gray-700 mb-1">
                Contact Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                id="contact_email"
                name="contact_email"
                value={formData.contact_email}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                required
              />
            </div>

            <div>
              <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                Full Address
              </label>
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Street, City, Province, Zip"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>
          </div>

          <div className="mt-8">
            <button
              type="submit"
              className={`w-full py-3 px-4 rounded-md shadow-sm text-lg font-medium text-white transition-colors ${
                submissionStatus === 'loading'
                  ? 'bg-indigo-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
              disabled={submissionStatus === 'loading'}
            >
              {submissionStatus === 'loading' ? 'Registering School...' : 'Register School'}
            </button>
            
            {submissionError && (
              <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-md text-center border border-red-200">
                {submissionError}
              </div>
            )}
            
            {successMessage && (
              <div className="mt-4 p-3 bg-green-50 text-green-600 rounded-md text-center border border-green-200">
                {successMessage}
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default SchoolRegistrationForm;