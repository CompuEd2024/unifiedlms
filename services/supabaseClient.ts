import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://uwbhlocplplycqmkhifk.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV3Ymhsb2NwbHBseWNxbWtoaWZrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk3MDA3MTgsImV4cCI6MjA4NTI3NjcxOH0.dOD4XtMgHP5mhieKEpzk7ga0hRuuvzAlm9mix2vn0vk';

export const supabase = createClient(supabaseUrl, supabaseKey);

console.log('Supabase client initialized.');
