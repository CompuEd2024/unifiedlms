export enum ViewType {
  Dashboard = 'Dashboard',
  SchoolRegistration = 'SchoolRegistration',
  SchoolOnboarding = 'SchoolOnboarding',
  StudentProfiles = 'StudentProfiles',
  CourseSections = 'CourseSections',
  StudentEnrollment = 'StudentEnrollment',
  CommunityInvolvement = 'CommunityInvolvement',
}

export interface NavigationItem {
  id: ViewType;
  name: string;
  icon: string; // Placeholder for icon class or SVG path
}

export interface Profile {
  id: string; // Assuming UUID from Supabase
  first_name: string;
  last_name: string;
  oen: string; // Ontario Education Number or similar unique identifier
  // Add other student profile fields as needed
}

export enum ActivityStatus {
  Pending = 'Pending',
  Approved = 'Approved',
  Rejected = 'Rejected',
  Completed = 'Completed',
}

export interface ActivityFormData {
  selectedStudent: Profile | null;
  activity_date: string;
  activity_description: string;
  organization_name: string;
  supervisor_name: string;
  supervisor_contact: string;
  hours_completed: number;
  is_eligible: boolean;
  status: ActivityStatus;
}
