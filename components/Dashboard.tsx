import React from 'react';
import { ViewType, NavigationItem } from '../types';

interface DashboardProps {
  onNavigate: (view: ViewType) => void;
  items: NavigationItem[];
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate, items }) => {
  return (
    <div className="p-6 md:p-8">
      <h2 className="text-3xl font-extrabold text-gray-800 mb-8">Welcome to Your School Dashboard!</h2>
      <p className="text-lg text-gray-600 mb-10">
        Quickly navigate through the system by selecting an action below.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items
          .filter(item => item.id !== ViewType.Dashboard) // Don't show Dashboard card on the Dashboard itself
          .map((item) => (
            <div
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="bg-white p-6 rounded-xl shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer border border-gray-200 flex flex-col items-center text-center"
            >
              <div className="text-5xl text-indigo-600 mb-4">{item.icon}</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">{item.name}</h3>
              <p className="text-gray-500 text-sm">
                Manage {item.name.toLowerCase()} within the system.
              </p>
            </div>
          ))}
      </div>
    </div>
  );
};

export default Dashboard;
