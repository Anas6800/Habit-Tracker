import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useDarkMode } from '../contexts/DarkModeContext';
import { HabitService } from '../services/habitService';
import { Habit } from '../types';
import AddHabit from './AddHabit';
import HabitList from './HabitList';
import DailyCheckin from './DailyCheckin';
import ProgressCharts from './ProgressCharts';
import UserProfile from './UserProfile';

type TabType = 'habits' | 'checkin' | 'progress' | 'profile';

export default function Dashboard() {
  const { currentUser, logout } = useAuth();
  const { isDarkMode, toggleDarkMode } = useDarkMode();
  const navigate = useNavigate();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('habits');
  const [showAddHabit, setShowAddHabit] = useState(false);

  useEffect(() => {
    if (currentUser) {
      loadHabits();
    }
  }, [currentUser]);

  const loadHabits = async () => {
    if (!currentUser) return;
    
    try {
      setLoading(true);
      const userHabits = await HabitService.getUserHabits(currentUser.uid);
      setHabits(userHabits);
    } catch (error) {
      console.error('Failed to load habits:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleHabitAdded = () => {
    loadHabits();
  };

  const handleHabitUpdated = () => {
    loadHabits();
  };

  const handleHabitDeleted = () => {
    loadHabits();
  };

  const handleProgressUpdated = () => {
    loadHabits();
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out:', error);
    }
  };

  const tabs = [
    { id: 'habits', name: 'My Habits', icon: '📋' },
    { id: 'checkin', name: 'Daily Check-in', icon: '✅' },
    { id: 'progress', name: 'Progress', icon: '📊' },
    { id: 'profile', name: 'Profile', icon: '👤' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-black">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300 text-lg">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-black">
      {/* Header */}
      <header className="glass-card border-b border-white/20 dark:border-gray-700/20 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 sm:py-6 space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-3">
              <div className="h-8 w-8 sm:h-10 sm:w-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                <svg className="h-5 w-5 sm:h-6 sm:w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold gradient-text">Habit Tracker</h1>
            </div>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
              <span className="text-sm sm:text-base text-gray-700 dark:text-gray-300 truncate max-w-xs sm:max-w-none">
                Welcome, {currentUser?.email}
              </span>
              
              <div className="flex items-center space-x-2 sm:space-x-4">
                {/* Dark Mode Toggle */}
                <button
                  onClick={toggleDarkMode}
                  className="p-2 rounded-xl bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200"
                  title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                >
                  {isDarkMode ? (
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                    </svg>
                  )}
                </button>
                
                <button
                  onClick={handleLogout}
                  className="btn-secondary text-sm sm:text-base px-3 py-2 sm:px-6 sm:py-3"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Navigation */}
        <div className="flex flex-wrap justify-center sm:justify-start gap-1 sm:gap-2 mb-6 sm:mb-8 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl p-1 sm:p-2 shadow-lg">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`tab-button flex items-center space-x-1 sm:space-x-2 text-sm sm:text-base px-3 py-2 sm:px-6 sm:py-3 ${
                activeTab === tab.id ? 'active' : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              <span className="text-base sm:text-lg">{tab.icon}</span>
              <span className="hidden xs:inline">{tab.name}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="animate-fade-in-up">
          {activeTab === 'habits' && (
            <div className="space-y-4 sm:space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-100">My Habits</h2>
                <button
                  onClick={() => setShowAddHabit(true)}
                  className="btn-primary w-full sm:w-auto flex items-center justify-center px-4 py-2.5 sm:px-6 sm:py-3"
                >
                  <svg className="h-4 w-4 sm:h-5 sm:w-5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <span className="whitespace-nowrap">Add New Habit</span>
                </button>
              </div>
              <HabitList 
                habits={habits} 
                onHabitUpdated={handleHabitUpdated} 
                onHabitDeleted={handleHabitDeleted}
              />
            </div>
          )}

          {activeTab === 'checkin' && (
            <div className="space-y-4 sm:space-y-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-100">Daily Check-in</h2>
              <DailyCheckin 
                habits={habits} 
                onProgressUpdated={handleProgressUpdated}
              />
            </div>
          )}

          {activeTab === 'progress' && (
            <div className="space-y-4 sm:space-y-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-100">Progress & Analytics</h2>
              <ProgressCharts habits={habits} />
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-4 sm:space-y-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-100">User Profile</h2>
              <UserProfile />
            </div>
          )}
        </div>
      </main>

      {/* Add Habit Modal */}
      {showAddHabit && (
        <AddHabit
          onHabitAdded={handleHabitAdded}
          onClose={() => setShowAddHabit(false)}
        />
      )}
    </div>
  );
}
