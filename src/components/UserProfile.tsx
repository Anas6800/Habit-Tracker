import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useDarkMode } from '../contexts/DarkModeContext';

export default function UserProfile() {
  const { currentUser, logout } = useAuth();
  const { isDarkMode, toggleDarkMode } = useDarkMode();
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(currentUser?.displayName || '');
  const [loading, setLoading] = useState(false);

  const handleSaveProfile = async () => {
    if (!currentUser) return;
    
    try {
      setLoading(true);
      // In a real app, you'd update the user profile here
      // For now, we'll just simulate the update
      await new Promise(resolve => setTimeout(resolve, 1000));
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Failed to log out:', error);
    }
  };

  return (
    <div className="card">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
        <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 dark:text-gray-100">Profile & Settings</h2>
        <button
          onClick={handleLogout}
          className="btn-secondary bg-red-600 hover:bg-red-700 text-white border-red-600 w-full sm:w-auto"
        >
          Logout
        </button>
      </div>

      <div className="space-y-8">
        {/* User Info */}
        <div>
          <h3 className="text-xl font-medium text-gray-800 dark:text-gray-100 mb-6">Account Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email
              </label>
              <input
                type="email"
                value={currentUser?.email || ''}
                disabled
                className="input-field bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Display Name
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="input-field"
                  placeholder="Enter your display name"
                />
              ) : (
                <input
                  type="text"
                  value={displayName || 'Not set'}
                  disabled
                  className="input-field bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
                />
              )}
            </div>
          </div>
          
          {isEditing && (
            <div className="flex space-x-3 mt-6">
              <button
                onClick={handleSaveProfile}
                disabled={loading}
                className="btn-primary disabled:opacity-50"
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Saving...
                  </div>
                ) : (
                  'Save Changes'
                )}
              </button>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setDisplayName(currentUser?.displayName || '');
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          )}
          
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="mt-6 btn-secondary"
            >
              Edit Profile
            </button>
          )}
        </div>

        {/* Account Stats */}
        <div>
          <h3 className="text-lg sm:text-xl font-medium text-gray-800 dark:text-gray-100 mb-4 sm:mb-6">Account Statistics</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="stats-card">
              <div className="text-3xl font-bold gradient-text mb-2">
                {currentUser?.emailVerified ? '✓' : '✗'}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Email Verified</div>
            </div>
            
            <div className="stats-card">
              <div className="text-2xl font-bold gradient-text mb-2">
                {currentUser?.metadata.creationTime ? 
                  new Date(currentUser.metadata.creationTime).toLocaleDateString() : 
                  'N/A'
                }
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Member Since</div>
            </div>
            
            <div className="stats-card">
              <div className="text-2xl font-bold gradient-text mb-2">
                {currentUser?.metadata.lastSignInTime ? 
                  new Date(currentUser.metadata.lastSignInTime).toLocaleDateString() : 
                  'N/A'
                }
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Last Sign In</div>
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div>
          <h3 className="text-lg sm:text-xl font-medium text-gray-800 dark:text-gray-100 mb-4 sm:mb-6">Preferences</h3>
          <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 space-y-3 sm:space-y-0">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                  <svg className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <div className="font-medium text-gray-800 dark:text-gray-100 text-sm sm:text-base">Email Notifications</div>
                  <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Receive reminders and updates</div>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer self-start sm:self-center">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-10 h-5 sm:w-11 sm:h-6 bg-gray-200 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 sm:after:h-5 sm:after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 space-y-3 sm:space-y-0">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                  {isDarkMode ? (
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700 dark:text-gray-300" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                    </svg>
                  )}
                </div>
                <div>
                  <div className="font-medium text-gray-800 dark:text-gray-100 text-sm sm:text-base">Dark Mode</div>
                  <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Use dark theme</div>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer self-start sm:self-center">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={isDarkMode}
                  onChange={toggleDarkMode}
                />
                <div className="w-10 h-5 sm:w-11 sm:h-6 bg-gray-200 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 dark:peer-focus:ring-purple-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 sm:after:h-5 sm:after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
