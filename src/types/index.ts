export interface Habit {
  id: string;
  name: string;
  description?: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  startDate: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface Progress {
  id: string;
  habitId: string;
  date: string;
  completed: boolean;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface UserStats {
  totalHabits: number;
  completedToday: number;
  streak: number;
  completionRate: number;
}
