import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  query, 
  where, 
  orderBy,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { Habit, Progress } from '../types';

export class HabitService {
  // GMT+5 date helper
  private static getGmtPlus5DateKey(date: Date = new Date()): string {
    // Shift time +5 hours, then take date parts
    const shifted = new Date(date.getTime() + 5 * 60 * 60 * 1000);
    const y = shifted.getUTCFullYear();
    const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
    const day = String(shifted.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  // Create a new habit
  static async createHabit(userId: string, habitData: Omit<Habit, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const habitRef = collection(db, 'users', userId, 'habits');
    const docRef = await addDoc(habitRef, {
      ...habitData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return docRef.id;
  }

  // Get all habits for a user
  static async getUserHabits(userId: string): Promise<Habit[]> {
    const habitsRef = collection(db, 'users', userId, 'habits');
    const q = query(habitsRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Habit));
  }

  // Update a habit
  static async updateHabit(userId: string, habitId: string, updates: Partial<Habit>): Promise<void> {
    const habitRef = doc(db, 'users', userId, 'habits', habitId);
    await updateDoc(habitRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
  }

  // Delete a habit
  static async deleteHabit(userId: string, habitId: string): Promise<void> {
    const habitRef = doc(db, 'users', userId, 'habits', habitId);
    await deleteDoc(habitRef);
    
    // Also delete all progress records for this habit
    await this.deleteHabitProgress(userId, habitId);
  }

  // Delete all progress records for a specific habit
  static async deleteHabitProgress(userId: string, habitId: string): Promise<void> {
    const progressRef = collection(db, 'users', userId, 'progress');
    const q = query(progressRef, where('habitId', '==', habitId));
    const snapshot = await getDocs(q);
    
    // Delete all progress records for this habit
    const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
    await Promise.all(deletePromises);
  }

  // Get progress by habit ID and date
  static async getProgressByHabitAndDate(userId: string, habitId: string, date: string): Promise<Progress | null> {
    const progressRef = collection(db, 'users', userId, 'progress');
    const q = query(
      progressRef, 
      where('habitId', '==', habitId),
      where('date', '==', date)
    );
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) return null;
    
    const doc = snapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data()
    } as Progress;
  }

  // Record or update progress for a habit
  static async recordProgress(userId: string, progressData: Omit<Progress, 'id' | 'createdAt'>): Promise<string> {
    const { habitId, date } = progressData;
    
    // Check if progress already exists for this habit and date
    const existingProgress = await this.getProgressByHabitAndDate(userId, habitId, date);
    
    if (existingProgress) {
      // Update existing progress
      const progressRef = doc(db, 'users', userId, 'progress', existingProgress.id);
      await updateDoc(progressRef, {
        completed: progressData.completed,
        notes: progressData.notes || '',
        updatedAt: serverTimestamp()
      });
      return existingProgress.id;
    } else {
      // Create new progress
      const progressRef = collection(db, 'users', userId, 'progress');
      const docRef = await addDoc(progressRef, {
        ...progressData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return docRef.id;
    }
  }

  // Get progress for a specific date, but only for existing habits
  static async getProgressForDate(userId: string, date: string, existingHabitIds?: string[]): Promise<Progress[]> {
    const progressRef = collection(db, 'users', userId, 'progress');
    const q = query(progressRef, where('date', '==', date));
    const snapshot = await getDocs(q);
    
    let progress = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Progress));
    
    // If we have existing habit IDs, filter out progress for deleted habits
    if (existingHabitIds) {
      progress = progress.filter(p => existingHabitIds.includes(p.habitId));
    }
    
    return progress;
  }

  // Get progress for a specific habit
  static async getHabitProgress(userId: string, habitId: string, days: number = 30): Promise<Progress[]> {
    const progressRef = collection(db, 'users', userId, 'progress');
    const q = query(
      progressRef, 
      where('habitId', '==', habitId),
      orderBy('date', 'desc')
    );
    const snapshot = await getDocs(q);
    
    const progress = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Progress));

    // Filter to last N days
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return progress.filter(p => new Date(p.date) >= cutoffDate);
  }

  // Clean up duplicate progress records for the same habit and date
  static async cleanupDuplicateProgress(userId: string, date: string, existingHabitIds?: string[]): Promise<void> {
    const progressRef = collection(db, 'users', userId, 'progress');
    const q = query(progressRef, where('date', '==', date));
    const snapshot = await getDocs(q);
    
    // Group by habitId to find duplicates
    const progressByHabit = new Map<string, Progress[]>();
    
    snapshot.docs.forEach(doc => {
      const progress = {
        id: doc.id,
        ...doc.data()
      } as Progress;
      
      // Only process progress for existing habits
      if (existingHabitIds && !existingHabitIds.includes(progress.habitId)) {
        return;
      }
      
      if (!progressByHabit.has(progress.habitId)) {
        progressByHabit.set(progress.habitId, []);
      }
      progressByHabit.get(progress.habitId)!.push(progress);
    });
    
    // For each habit, keep only the most recent progress record and delete others
    for (const [habitId, progressRecords] of Array.from(progressByHabit.entries())) {
      if (progressRecords.length > 1) {
        // Sort by creation time (newest first) and keep the first one
        progressRecords.sort((a: Progress, b: Progress) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        
        // Delete all but the first (most recent) record
        const recordsToDelete = progressRecords.slice(1);
        for (const record of recordsToDelete) {
          await deleteDoc(doc(db, 'users', userId, 'progress', record.id));
        }
      }
    }
  }

  // Clean up orphaned progress records (progress for deleted habits)
  static async cleanupOrphanedProgress(userId: string, existingHabitIds: string[]): Promise<void> {
    const progressRef = collection(db, 'users', userId, 'progress');
    const snapshot = await getDocs(progressRef);
    
    const progressToDelete: string[] = [];
    
    snapshot.docs.forEach(doc => {
      const progress = doc.data() as Progress;
      // If this progress is for a habit that no longer exists, mark it for deletion
      if (!existingHabitIds.includes(progress.habitId)) {
        progressToDelete.push(doc.id);
      }
    });
    
    // Delete all orphaned progress records
    if (progressToDelete.length > 0) {
      const deletePromises = progressToDelete.map(id => 
        deleteDoc(doc(db, 'users', userId, 'progress', id))
      );
      await Promise.all(deletePromises);
    }
  }
}
