import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import SchoolRegistration from './components/SchoolRegistration';
import SchoolOnboarding from './components/SchoolOnboarding';
import StudentProfiles from './components/StudentProfiles';
import CourseSections from './components/CourseSections';
import StudentEnrollment from './components/StudentEnrollment';
import CommunityInvolvement from './components/CommunityInvolvement';
import { ViewType, NavigationItem } from './types';

// Ensure supabase client is initialized
import { supabase } from './services/supabaseClient';

function App() {
  const [activeView, setActiveView] = useState<ViewType>(ViewType.Dashboard);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navigationItems: NavigationItem[] = [
    { id: ViewType.Dashboard, name: 'Dashboard', icon: '🏠' },
    { id: ViewType.SchoolRegistration, name: 'School Registration', icon: '🏫' },
    { id: ViewType.SchoolOnboarding, name: 'School Onboarding', icon: '🚀' },
    { id: ViewType.StudentProfiles, name: 'Student Profiles', icon: '🧑‍🎓' },
    { id: ViewType.CourseSections, name: 'Course Sections', icon: '📚' },
    { id: ViewType.StudentEnrollment, name: 'Student Enrollment', icon: '📝' },
    { id: ViewType.CommunityInvolvement, name: 'Community Involvement', icon: '🤝' },
  ];

  const renderContent = useCallback(() => {
    switch (activeView) {
      case ViewType.Dashboard:
        return <Dashboard onNavigate={setActiveView} items={navigationItems} />;
      case ViewType.SchoolRegistration:
        return <SchoolRegistration />;
      case ViewType.SchoolOnboarding:
        return <SchoolOnboarding />;
      case ViewType.StudentProfiles:
        return <StudentProfiles />;
      case ViewType.CourseSections:
        return <CourseSections />;
      case ViewType.StudentEnrollment:
        return <StudentEnrollment />;
      case ViewType.CommunityInvolvement:
        return <CommunityInvolvement />;
      default:
        return <Dashboard onNavigate={setActiveView} items={navigationItems} />;
    }
  }, [activeView, navigationItems]);

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen(prev => !prev);
  }, []);

  // Close sidebar on larger screens if it was open from mobile
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768 && isSidebarOpen) {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isSidebarOpen]);

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        items={navigationItems}
        isSidebarOpen={isSidebarOpen}
        toggleSidebar={toggleSidebar}
      />

      <main className="flex-1 overflow-auto md:ml-64 p-4 md:p-0">
        {/* Padding for mobile content when sidebar is closed, to not overlap toggle button */}
        <div className="block md:hidden h-16"></div> 
        <div className="bg-white min-h-full rounded-lg shadow-md md:m-8">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

export default App;
