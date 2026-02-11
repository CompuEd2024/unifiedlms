import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';

interface School {
  id: string;
  name: string;
  contact_email: string;
}

const SchoolOnboarding: React.FC = () => {
  const [schools, setSchools] = useState<School[]>([]);
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>('');
  const [formData, setFormData] = useState({
    logo_url: '',
    primary_color: '#1a73e8',
    secondary_color: '#f1f3f4',
    address: '',
    contact_email: '',
    // Partnership Roles
    local_principal_name: '',
    sycamore_liaison_name: '',
    local_project_coordinator: '',
    osr_custodian: '',
    is_custodian_same_as_principal: true,
    // Compliance & AI (Matching your SQL Column Names)
    ministry_bsid_code: '',
    envisioned_ai_suite_level: 'Standard',
    instructional_hours_per_week: 25,
    language_support_needed: false,
    academic_calendar_start: '', // Matched to SQL
    academic_calendar_end: '',   // Matched to SQL
    attendance_strategy: 'video_reflection'
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const fetchSchools = async () => {
      const { data, error } = await supabase
        .from('schools')
        .select('id, name, contact_email');
      if (data) setSchools(data);
    };
    fetchSchools();
  }, []);

  useEffect(() => {
    if (formData.is_custodian_same_as_principal) {
      setFormData(prev => ({ ...prev, osr_custodian: prev.local_principal_name }));
    }
  }, [formData.local_principal_name, formData.is_custodian_same_as_principal]);

  const handleSchoolChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedSchoolId(id);
    const school = schools.find(s => s.id === id);
    if (school) setFormData(prev => ({ ...prev, contact_email: school.contact_email }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFormData(prev => ({ ...prev, [name]: val }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSchoolId) {
      setMessage({ type: 'error', text: 'Please select a school first.' });
      return;
    }

    setLoading(true);
    const { error } = await supabase
      .from('schools')
      .update({
        logo_url: formData.logo_url,
        // primary_color: formData.primary_color, // Add to SQL if needed
        // secondary_color: formData.secondary_color, // Add to SQL if needed
        ministry_bsid_code: formData.ministry_bsid_code,
        local_principal_name: formData.local_principal_name,
        sycamore_liaison_name: formData.sycamore_liaison_name,
        local_project_coordinator: formData.local_project_coordinator,
        // osr_custodian: formData.osr_custodian, // ERROR FIX: Remove if not in your SQL table yet
        envisioned_ai_suite_level: formData.envisioned_ai_suite_level,
        instructional_hours_per_week: Number(formData.instructional_hours_per_week),
        language_support_needed: formData.language_support_needed,
        academic_calendar_start: formData.academic_calendar_start, // Fixed mapping
        academic_calendar_end: formData.academic_calendar_end,     // Fixed mapping
        // attendance_strategy: formData.attendance_strategy // Add to SQL if needed
      })
      .eq('id', selectedSchoolId);

    if (error) setMessage({ type: 'error', text: error.message });
    else setMessage({ type: 'success', text: 'International Partnership details updated!' });
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-xl p-8 mt-6">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-2 text-center">🌍 School Onboarding</h1>
      <p className="text-gray-500 text-center mb-8 text-sm">Configure international OSSD partnership and AI compliance settings</p>

      {message && (
        <div className={`p-4 mb-6 rounded-md ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-10">
        {/* SECTION 1: IDENTITY */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-blue-600 border-b pb-2">Institution Identity</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700">Select Registered School *</label>
              <select value={selectedSchoolId} onChange={handleSchoolChange} required className="mt-1 block w-full px-4 py-2 border rounded-md border-gray-300 shadow-sm">
                <option value="">-- Choose School --</option>
                {schools.map(school => <option key={school.id} value={school.id}>{school.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700">Ministry BSID Code</label>
              <input name="ministry_bsid_code" value={formData.ministry_bsid_code} onChange={handleChange} className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm" placeholder="e.g. 123456" />
            </div>
          </div>
        </section>

        {/* SECTION 2: PARTNERSHIP ROLES */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-blue-600 border-b pb-2">OSSD Partnership & Roles</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="block text-sm font-bold text-gray-700">Local Principal Name *</label>
              <input name="local_principal_name" value={formData.local_principal_name} onChange={handleChange} required className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm" />
              <p className="mt-2 text-xs text-gray-500 italic">Legal head of the local institution; holds ultimate responsibility for staff oversight and OSSD academic integrity.</p>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700">Sycamore Liaison Name *</label>
              <input name="sycamore_liaison_name" value={formData.sycamore_liaison_name} onChange={handleChange} required className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm" />
              <p className="mt-2 text-xs text-gray-500 italic">Ontario-based contact at Sycamore School responsible for credit validation and communication with the Ministry.</p>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700">Local Project Coordinator *</label>
              <input name="local_project_coordinator" value={formData.local_project_coordinator} onChange={handleChange} required className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm" />
              <p className="mt-2 text-xs text-gray-500 italic">Lead educator at the local site who manages daily student project milestones and EnvisionEd AI activity.</p>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-bold text-gray-700">OSR Custodian Name</label>
                <label className="flex items-center text-xs text-blue-600 cursor-pointer font-medium">
                  <input type="checkbox" name="is_custodian_same_as_principal" checked={formData.is_custodian_same_as_principal} onChange={handleChange} className="mr-1 h-3 w-3" />
                  Same as Principal
                </label>
              </div>
              <input name="osr_custodian" value={formData.osr_custodian} onChange={handleChange} disabled={formData.is_custodian_same_as_principal} className={`block w-full px-4 py-2 border rounded-md shadow-sm ${formData.is_custodian_same_as_principal ? 'bg-gray-50 text-gray-400' : 'border-gray-300'}`} />
              <p className="mt-2 text-xs text-gray-500 italic">The person legally responsible for the security, maintenance, and privacy of Ontario Student Record (OSR) physical/digital files.</p>
            </div>
          </div>
        </section>

        {/* SECTION 3: AI & OPERATIONAL SETTINGS */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-blue-600 border-b pb-2">Operational & AI Settings</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="col-span-1 md:col-span-2">
              <label className="block text-sm font-bold text-gray-700">AI Suite Level</label>
              <select name="envisioned_ai_suite_level" value={formData.envisioned_ai_suite_level} onChange={handleChange} className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm bg-blue-50/30">
                <option value="Standard">Standard</option>
                <option value="Advanced">Advanced</option>
                <option value="Professional">Professional</option>
              </select>
              <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-xs font-bold text-gray-600 mb-1">Level Capabilities:</p>
                <ul className="text-xs text-gray-500 list-disc pl-4 space-y-1">
                  <li><strong>Standard:</strong> Core lesson automation, basic automated grading, and ESL translation support.</li>
                  <li><strong>Advanced:</strong> Deep learning insights, predictive analytics, and audio lesson summaries (NotebookLM style).</li>
                  <li><strong>Professional:</strong> Full generative video for teachers, high-priority processing, and dedicated Ministry audit-trail reporting.</li>
                </ul>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700">Academic Calendar (Start - End)</label>
              <div className="flex gap-2">
                <input type="date" name="academic_calendar_start" value={formData.academic_calendar_start} onChange={handleChange} className="mt-1 block w-1/2 px-3 py-2 border border-gray-300 rounded-md shadow-sm" />
                <input type="date" name="academic_calendar_end" value={formData.academic_calendar_end} onChange={handleChange} className="mt-1 block w-1/2 px-3 py-2 border border-gray-300 rounded-md shadow-sm" />
              </div>
              <p className="mt-2 text-xs text-gray-500 italic">Used to calculate and verify the 110-hour instructional requirement for OSSD credits.</p>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700">Attendance Verification Strategy</label>
              <select name="attendance_strategy" value={formData.attendance_strategy} onChange={handleChange} className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm">
                <option value="video_reflection">30-Sec Video Reflection</option>
                <option value="physical_prototype">Photo of Physical Prototype</option>
                <option value="local_interview">Local Community Interview</option>
                <option value="concept_collage">Concept Collage with Student ID</option>
                <option value="mistake_hunt">In-Video 'Mistake Hunt' Verification</option>
              </select>
              <p className="mt-2 text-xs text-gray-500 italic">The 'AI-Proof' evidence type students must provide to prove active engagement with lesson content.</p>
            </div>
          </div>
        </section>

        <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-4 rounded-md font-extrabold hover:bg-blue-700 shadow-xl transition-all transform active:scale-95 uppercase tracking-wide">
          {loading ? 'Updating Global Onboarding Data...' : 'Complete International Onboarding'}
        </button>
      </form>
    </div>
  );
};

export default SchoolOnboarding;