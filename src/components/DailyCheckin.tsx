import React, { useState, useEffect, useCallback } from 'react';
import { HabitService } from '../services/habitService';
import { useAuth } from '../contexts/AuthContext';
import { Habit, Progress } from '../types';

interface DailyCheckinProps {
  habits: Habit[];
  onProgressUpdated: () => void;
}

export default function DailyCheckin({ habits, onProgressUpdated }: DailyCheckinProps) {
  const [progress, setProgress] = useState<Progress[]>([]);
  const [loading, setLoading] = useState(false);
  const [clickedHabits, setClickedHabits] = useState<Set<string>>(new Set());
  
  // GMT+5 date helper
  const getGmtPlus5DateKey = (date: Date = new Date()): string => {
    const shifted = new Date(date.getTime() + 5 * 60 * 60 * 1000);
    const y = shifted.getUTCFullYear();
    const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
    const day = String(shifted.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  
  const [currentDate] = useState(getGmtPlus5DateKey());
  const { currentUser } = useAuth();

  const loadTodayProgress = useCallback(async () => {
    if (!currentUser) return;
    
    try {
      // Get current habit IDs to filter progress
      const currentHabitIds = habits.map(h => h.id);
      const todayProgress = await HabitService.getProgressForDate(
        currentUser.uid, 
        currentDate, 
        currentHabitIds
      );
      setProgress(todayProgress);
    } catch (error) {
      console.error('Failed to load progress:', error);
    }
  }, [currentUser, habits, currentDate]);

  const cleanupProgress = useCallback(async () => {
    if (!currentUser) return;
    
    try {
      // Get current habit IDs to filter progress during cleanup
      const currentHabitIds = habits.map(h => h.id);
      
      // First, clean up orphaned progress (progress for deleted habits)
      await HabitService.cleanupOrphanedProgress(currentUser.uid, currentHabitIds);
      
      // Then, clean up duplicate progress for existing habits
      await HabitService.cleanupDuplicateProgress(currentUser.uid, currentDate, currentHabitIds);
      
      // Reload progress after cleanup, filtering for existing habits
      await loadTodayProgress();
    } catch (error) {
      console.error('Failed to cleanup progress:', error);
    }
  }, [currentUser, habits, currentDate, loadTodayProgress]);

  useEffect(() => {
    if (currentUser && habits.length > 0) {
      loadTodayProgress();
      // Clean up any duplicate progress records
      cleanupProgress();
    }
  }, [currentUser, habits, currentDate, loadTodayProgress, cleanupProgress]);


  const toggleHabitProgress = async (habitId: string) => {
    if (!currentUser || clickedHabits.has(habitId)) return;
    
    const existingProgress = progress.find(p => p.habitId === habitId);
    const isCompleted = existingProgress?.completed || false;
    
    try {
      // Add to clicked set to prevent multiple clicks
      setClickedHabits(prev => new Set(prev).add(habitId));
      setLoading(true);
      
      // Update progress using the improved service method
      await HabitService.recordProgress(currentUser.uid, {
        habitId,
        date: currentDate,
        completed: !isCompleted,
        notes: existingProgress?.notes || ''
      });
      
      // Reload progress to get updated data
      await loadTodayProgress();
      onProgressUpdated();
    } catch (error) {
      console.error('Failed to update progress:', error);
    } finally {
      setLoading(false);
      // Remove from clicked set after operation completes
      setClickedHabits(prev => {
        const newSet = new Set(prev);
        newSet.delete(habitId);
        return newSet;
      });
    }
  };

  const getHabitProgress = (habitId: string) => {
    return progress.find(p => p.habitId === habitId);
  };

  const getCompletionRate = () => {
    if (habits.length === 0) return 0;
    
    // Count unique completed habits, not all progress records
    const completedHabitIds = new Set(
      progress
        .filter(p => p.completed)
        .map(p => p.habitId)
    );
    
    const completedCount = completedHabitIds.size;
    const rate = Math.round((completedCount / habits.length) * 100);
    
    // Ensure percentage never exceeds 100%
    return Math.min(rate, 100);
  };

  if (habits.length === 0) {
    return null;
  }

  return (
    <div className="card">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 dark:text-gray-100">Today's Check-in</h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">{new Date(currentDate).toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}</p>
        </div>
        <div className="text-left sm:text-right">
          <div className="text-2xl sm:text-3xl font-bold gradient-text">{getCompletionRate()}%</div>
          <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Complete</div>
        </div>
      </div>

      <div className="space-y-3">
        {habits.map((habit) => {
          const habitProgress = getHabitProgress(habit.id);
          const isCompleted = habitProgress?.completed || false;
          const isClicking = clickedHabits.has(habit.id);
          
          return (
            <div
              key={habit.id}
              className={`habit-item transition-all duration-200 ${
                isCompleted 
                  ? 'border-l-green-500 bg-green-50/50 dark:bg-green-900/20' 
                  : 'border-l-gray-300 bg-gray-50/50 dark:bg-gray-700/50'
              }`}
            >
              <div className="flex items-center p-3 sm:p-4">
                <div
                  className="w-3 h-3 sm:w-4 sm:h-4 rounded-full mr-3 sm:mr-4 flex-shrink-0"
                  style={{ backgroundColor: habit.color }}
                />
                
                <div className="flex-1 min-w-0">
                  <h3 className={`font-medium text-base sm:text-lg ${
                    isCompleted ? 'text-green-800 dark:text-green-200' : 'text-gray-800 dark:text-gray-100'
                  }`}>
                    {habit.name}
                  </h3>
                  {habit.description && (
                    <p className={`text-xs sm:text-sm mt-1 ${
                      isCompleted ? 'text-green-600 dark:text-green-300' : 'text-gray-600 dark:text-gray-400'
                    }`}>
                      {habit.description}
                    </p>
                  )}
                </div>
                
                <button
                  onClick={() => toggleHabitProgress(habit.id)}
                  disabled={loading || isClicking}
                  className={`ml-2 sm:ml-4 p-2 sm:p-3 rounded-full transition-all duration-200 flex-shrink-0 ${
                    isCompleted
                      ? 'bg-green-100 dark:bg-green-800 text-green-600 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-700 shadow-lg'
                      : 'bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-500'
                  } disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105`}
                >
                  {isClicking ? (
                    <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-current"></div>
                  ) : isCompleted ? (
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 pt-6 border-t border-gray-200">
        <div className="flex justify-between text-sm text-gray-600 mb-3">
          <span>Progress: {new Set(progress.filter(p => p.completed).map(p => p.habitId)).size} of {habits.length} completed</span>
          <span>{getCompletionRate()}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-500 ease-out"
            style={{ 
              width: `${Math.min(getCompletionRate(), 100)}%`,
              maxWidth: '100%'
            }}
          />
        </div>
      </div>
    </div>
  );
}
