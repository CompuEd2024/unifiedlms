// types.ts

export enum ViewType {
  Dashboard = 'Dashboard',
  SchoolRegistration = 'SchoolRegistration',
  SchoolOnboarding = 'SchoolOnboarding',
  StudentProfiles = 'StudentProfiles',
  CourseSections = 'CourseSections',
  StudentEnrollment = 'StudentEnrollment',
  CourseEnrollment = 'CourseEnrollment',
  CommunityInvolvement = 'CommunityInvolvement',
}

export interface NavigationItem {
  id: ViewType;
  name: string;
  icon: string;
}

export interface Profile {
  id: string;
  first_name: string;
  last_name: string;
  oen: string;
  role: 'admin' | 'teacher' | 'student' | 'parent';
  school_id?: string | null;
}

export interface Course {
  id: string;
  course_name: string;
  course_code: string;
  credit_value?: number;
}

export enum EnrollmentStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  WITHDRAWN = 'withdrawn',
}

export interface Enrollment {
  id?: string;
  student_id: string;
  course_id: string;
  status: EnrollmentStatus;
  enrolled_at?: string;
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