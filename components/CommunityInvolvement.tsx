import React, { useState, useCallback, useMemo } from 'react';
import StudentLookup from './StudentLookup'; 
import AutocompleteInput from './AutocompleteInput';
import { supabase } from '../services/supabaseClient'; 
import { debounce } from '../utils/debounce';
import { ActivityStatus, ActivityFormData, Profile } from '../types';

// --- DATABASE SERVICE FUNCTIONS ---
const createCommunityInvolvementActivity = async (data: any) => {
  const { error } = await supabase
    .from('community_involvement_activities')
    .insert([data]);
  if (error) throw error;
};

// Fix: Explicitly type the return of the map to ensure string[]
const getDistinctOrganizationNames = async (query: string): Promise<string[]> => {
  const { data, error } = await supabase
    .from('community_involvement_activities')
    .select('organization_name')
    .ilike('organization_name', `%${query}%`);
  if (error) return [];
  // Fix: Explicitly cast 'data' to the expected type to resolve TypeScript error
  return [...new Set((data as Array<{ organization_name: string }>).map((item) => item.organization_name))];
};

// Fix: Explicitly type the return of the map to ensure string[]
const getDistinctSupervisorNames = async (query: string): Promise<string[]> => {
  const { data, error } = await supabase
    .from('community_involvement_activities')
    .select('supervisor_name')
    .ilike('supervisor_name', `%${query}%`);
  if (error) return [];
  // Fix: Explicitly cast 'data' to the expected type to resolve TypeScript error
  return [...new Set((data as Array<{ supervisor_name: string }>).map((item) => item.supervisor_name))];
};

// Fix: Explicitly type the return of the map to ensure string[]
const getDistinctSupervisorContacts = async (query: string): Promise<string[]> => {
  const { data, error } = await supabase
    .from('community_involvement_activities')
    .select('supervisor_contact')
    .ilike('supervisor_contact', `%${query}%`);
  if (error) return [];
  // Fix: Explicitly cast 'data' to the expected type to resolve TypeScript error
  return [...new Set((data as Array<{ supervisor_contact: string }>).map((item) => item.supervisor_contact))];
};

// --- MAIN COMPONENT ---
const CommunityInvolvement: React.FC = () => {
  const initialFormData: ActivityFormData = useMemo(() => ({
    selectedStudent: null,
    activity_date: '',
    activity_description: '',
    organization_name: '',
    supervisor_name: '',
    supervisor_contact: '',
    hours_completed: 0,
    is_eligible: true,
    status: ActivityStatus.Pending,
  }), []);

  const [formData, setFormData] = useState<ActivityFormData>(initialFormData);
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const newValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;

    setFormData(prev => ({
      ...prev,
      [name]: newValue
    }));
  }, []);

  const handleStudentSelect = useCallback((student: Profile | null) => {
    setFormData(prev => ({
      ...prev,
      selectedStudent: student
    }));
  }, []);

  const validateForm = (): boolean => {
    if (!formData.selectedStudent) {
      setSubmissionError('Please select a student.');
      return false;
    }
    if (!formData.activity_date) {
      setSubmissionError('Activity date is required.');
      return false;
    }
    if (!formData.activity_description.trim()) {
      setSubmissionError('Activity description is required.');
      return false;
    }
    if (!formData.organization_name.trim()) {
      setSubmissionError('Organization name is required.');
      return false;
    }
    if (!formData.supervisor_name.trim()) {
      setSubmissionError('Supervisor name is required.');
      return false;
    }
    if (!formData.supervisor_contact.trim()) {
      setSubmissionError('Supervisor contact is required.');
      return false;
    }
    if (formData.hours_completed <= 0) {
      setSubmissionError('Hours completed must be greater than zero.');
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
      const activityData = {
        student_id: formData.selectedStudent?.id,
        activity_date: formData.activity_date,
        activity_description: formData.activity_description,
        organization_name: formData.organization_name,
        supervisor_name: formData.supervisor_name,
        supervisor_contact: formData.supervisor_contact,
        hours_completed: formData.hours_completed,
        is_eligible: formData.is_eligible,
        status: formData.status,
      };

      await createCommunityInvolvementActivity(activityData);
      setSubmissionStatus('success');
      setSuccessMessage('Community involvement activity successfully recorded!');
      setFormData(initialFormData); 
    } catch (error: unknown) {
      setSubmissionStatus('error');
      if (error instanceof Error) {
        setSubmissionError(error.message);
      } else {
        setSubmissionError('An unexpected error occurred.');
      }
    }
  }, [formData, initialFormData, validateForm]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-4xl">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-8 text-center">
          Community Involvement Entry
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="p-6 bg-blue-50 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold text-blue-800 mb-4">1. Select Student</h2>
            <StudentLookup
              onSelectStudent={handleStudentSelect}
              initialStudent={formData.selectedStudent}
            />
          </div>

          <div className="p-6 bg-green-50 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold text-green-800 mb-4">2. Activity Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="activity_date" className="block text-sm font-medium text-gray-700 mb-1">
                  Activity Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  id="activity_date"
                  name="activity_date"
                  value={formData.activity_date}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  required
                />
              </div>
              <div>
                <AutocompleteInput
                  label="Organization Name"
                  name="organization_name"
                  value={formData.organization_name}
                  onChange={handleChange as (e: React.ChangeEvent<HTMLInputElement>) => void}
                  fetchSuggestions={getDistinctOrganizationNames}
                  placeholder="e.g., Local Food Bank"
                  required
                />
              </div>
            </div>
            <div className="mt-6">
              <label htmlFor="activity_description" className="block text-sm font-medium text-gray-700 mb-1">
                Activity Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="activity_description"
                name="activity_description"
                rows={4}
                value={formData.activity_description}
                onChange={handleChange}
                placeholder="Describe the student's involvement and tasks performed."
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                required
              ></textarea>
            </div>
          </div>

          <div className="p-6 bg-yellow-50 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold text-yellow-800 mb-4">3. Supervisor Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <AutocompleteInput
                  label="Supervisor Name"
                  name="supervisor_name"
                  value={formData.supervisor_name}
                  onChange={handleChange as (e: React.ChangeEvent<HTMLInputElement>) => void}
                  fetchSuggestions={getDistinctSupervisorNames}
                  placeholder="e.g., Jane Doe"
                  required
                />
              </div>
              <div>
                <AutocompleteInput
                  label="Supervisor Contact"
                  name="supervisor_contact"
                  value={formData.supervisor_contact}
                  onChange={handleChange as (e: React.ChangeEvent<HTMLInputElement>) => void}
                  fetchSuggestions={getDistinctSupervisorContacts}
                  placeholder="e.g., jane.doe@example.com"
                  required
                />
              </div>
            </div>
          </div>

          <div className="p-6 bg-purple-50 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold text-purple-800 mb-4">4. Hours & Eligibility</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="hours_completed" className="block text-sm font-medium text-gray-700 mb-1">
                  Hours Completed <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="hours_completed"
                  name="hours_completed"
                  value={formData.hours_completed}
                  onChange={handleChange}
                  step="0.1"
                  min="0.1"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  required
                />
              </div>
              <div className="flex items-center mt-5 md:mt-0">
                <input
                  type="checkbox"
                  id="is_eligible"
                  name="is_eligible"
                  checked={formData.is_eligible}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="is_eligible" className="ml-2 block text-sm font-medium text-gray-700">
                  Is Eligible for Program
                </label>
              </div>
            </div>
          </div>

          <div className="p-6 bg-red-50 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold text-red-800 mb-4">5. Status</h2>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="mt-1 block w-full pl-3 pr-10 py-2 border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              required
            >
              {Object.values(ActivityStatus).map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-8">
            <button
              type="submit"
              className={`w-full py-3 px-4 rounded-md shadow-sm text-lg font-medium text-white ${
                submissionStatus === 'loading'
                  ? 'bg-indigo-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
              disabled={submissionStatus === 'loading'}
            >
              {submissionStatus === 'loading' ? 'Submitting...' : 'Submit Activity'}
            </button>
            {submissionError && <div className="mt-4 text-red-600 text-center">{submissionError}</div>}
            {successMessage && <div className="mt-4 text-green-600 text-center">{successMessage}</div>}
          </div>
        </form>
      </div>
    </div>
  );
};

export default CommunityInvolvement;