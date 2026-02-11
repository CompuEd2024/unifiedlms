import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import SchoolRegistrationForm from './components/SchoolRegistrationForm'; 
import SchoolOnboarding from './components/SchoolOnboarding';
import StudentProfiles from './components/StudentProfiles';
import CourseSections from './components/CourseSections';
import StudentEnrollment from './components/StudentEnrollment'; // Form to create student profiles
import EnrollmentForm from './components/EnrollmentForm';       // Form to assign students to courses
import CommunityInvolvement from './components/CommunityInvolvement';
import { ViewType, NavigationItem } from './types';

function App() {
  const [activeView, setActiveView] = useState<ViewType>(ViewType.Dashboard);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navigationItems: NavigationItem[] = [
    { id: ViewType.Dashboard, name: 'Dashboard', icon: '🏠' },
    { id: ViewType.SchoolRegistration, name: 'School Registration', icon: '🏫' },
    { id: ViewType.SchoolOnboarding, name: 'School Onboarding', icon: '🚀' },
    { id: ViewType.StudentProfiles, name: 'Student Profiles', icon: '🧑‍🎓' },
    { id: ViewType.CourseSections, name: 'Course Sections', icon: '📚' },
    { id: ViewType.StudentEnrollment, name: 'Register New Student', icon: '👤' }, 
    { id: ViewType.CourseEnrollment, name: 'Course Enrollment', icon: '🎓' },
    { id: ViewType.CommunityInvolvement, name: 'Community Involvement', icon: '🤝' },
  ];

  const renderContent = useCallback(() => {
    switch (activeView) {
      case ViewType.Dashboard:
        return <Dashboard onNavigate={setActiveView} items={navigationItems} />;
      case ViewType.SchoolRegistration:
        return <SchoolRegistrationForm />; 
      case ViewType.SchoolOnboarding:
        return <SchoolOnboarding />;
      case ViewType.StudentProfiles:
        return <StudentProfiles />;
      case ViewType.CourseSections:
        return <CourseSections />;
      case ViewType.StudentEnrollment:
        return <StudentEnrollment />;
      case ViewType.CourseEnrollment:
        return <EnrollmentForm />;
      case ViewType.CommunityInvolvement:
        return <CommunityInvolvement />;
      default:
        return <Dashboard onNavigate={setActiveView} items={navigationItems} />;
    }
  }, [activeView]);

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen(prev => !prev);
  }, []);

  useEffect(() => {
    if (isSidebarOpen) setIsSidebarOpen(false);
  }, [activeView]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768 && isSidebarOpen) setIsSidebarOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isSidebarOpen]);

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans antialiased text-gray-900">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        items={navigationItems}
        isSidebarOpen={isSidebarOpen}
        toggleSidebar={toggleSidebar}
      />
      <main className="flex-1 overflow-auto md:ml-64 p-4 md:p-0">
        <div className="block md:hidden h-16"></div> 
        <div className="bg-white min-h-[calc(100vh-2rem)] md:min-h-[calc(100vh-4rem)] rounded-lg shadow-md md:m-8 overflow-hidden border border-gray-200">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

export default App;