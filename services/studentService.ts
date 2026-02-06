import { supabase } from './supabaseClient';
import { Profile } from '../types';

export const searchStudents = async (query: string): Promise<Profile[] | null> => {
  try {
    // 1. If query is empty, maybe return top 5 students or empty list
    const searchTerm = query.trim();
    
    let dbQuery = supabase
      .from('profiles')
      .select('id, first_name, last_name, oen');

    if (searchTerm) {
      // 2. This matches against the columns we saw in your database image
      dbQuery = dbQuery.or(`first_name.ilike.%${searchTerm}%,last_name.ilike.%${searchTerm}%,oen.ilike.%${searchTerm}%`);
    }

    const { data, error } = await dbQuery.limit(10);

    if (error) {
      console.error('Error fetching students:', error);
      return null;
    }

    return data as Profile[];
  } catch (err) {
    console.error('Unexpected error in searchStudents:', err);
    return null;
  }
};