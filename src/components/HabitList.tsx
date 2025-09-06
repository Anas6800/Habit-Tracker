import React, { useState } from 'react';
import { HabitService } from '../services/habitService';
import { useAuth } from '../contexts/AuthContext';
import { Habit } from '../types';

interface HabitListProps {
  habits: Habit[];
  onHabitUpdated: () => void;
  onHabitDeleted: () => void;
}

export default function HabitList({ habits, onHabitUpdated, onHabitDeleted }: HabitListProps) {
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [deletingHabit, setDeletingHabit] = useState<string | null>(null);
  const { currentUser } = useAuth();

  const handleDelete = async (habitId: string) => {
    if (!currentUser) return;
    
    try {
      setDeletingHabit(habitId);
      await HabitService.deleteHabit(currentUser.uid, habitId);
      onHabitDeleted();
    } catch (error) {
      console.error('Failed to delete habit:', error);
    } finally {
      setDeletingHabit(null);
    }
  };

  const handleEdit = async (habit: Habit) => {
    if (!currentUser) return;
    
    try {
      await HabitService.updateHabit(currentUser.uid, habit.id, {
        name: habit.name,
        description: habit.description,
        frequency: habit.frequency,
        color: habit.color
      });
      setEditingHabit(null);
      onHabitUpdated();
    } catch (error) {
      console.error('Failed to update habit:', error);
    }
  };

  if (habits.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 dark:text-gray-500 mb-4">
          <svg className="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No habits yet</h3>
        <p className="text-gray-500 dark:text-gray-400">Start building healthy habits by adding your first one!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {habits.map((habit) => (
        <div
          key={habit.id}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3 flex-1">
              <div
                className="w-4 h-4 rounded-full mt-1"
                style={{ backgroundColor: habit.color }}
              />
              <div className="flex-1 min-w-0">
                {editingHabit?.id === habit.id ? (
                  <input
                    type="text"
                    value={editingHabit.name}
                    onChange={(e) => setEditingHabit({ ...editingHabit, name: e.target.value })}
                    className="w-full text-lg font-medium text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    autoFocus
                  />
                ) : (
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">{habit.name}</h3>
                )}
                
                {habit.description && (
                  <p className="text-gray-600 dark:text-gray-400 mt-1">{habit.description}</p>
                )}
                
                <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                  <span className="capitalize">{habit.frequency}</span>
                  <span>Started {new Date(habit.startDate).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 ml-4">
              {editingHabit?.id === habit.id ? (
                <>
                  <button
                    onClick={() => handleEdit(editingHabit)}
                    className="text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-300 p-1"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setEditingHabit(null)}
                    className="text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300 p-1"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setEditingHabit(habit)}
                    className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 p-1"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleDelete(habit.id)}
                    disabled={deletingHabit === habit.id}
                    className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 p-1 disabled:opacity-50"
                  >
                    {deletingHabit === habit.id ? (
                      <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
