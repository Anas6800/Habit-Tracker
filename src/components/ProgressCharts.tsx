import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import { Habit, Progress } from '../types';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../firebase/config';

interface ProgressChartsProps {
  habits: Habit[];
}

type Range = '7d' | '4w';

type HabitProgressMap = { [habitId: string]: Progress[] };

export default function ProgressCharts({ habits }: ProgressChartsProps) {
  const { currentUser } = useAuth();
  const [range, setRange] = useState<Range>('7d');
  const [loading, setLoading] = useState(true);
  const [progressByHabit, setProgressByHabit] = useState<HabitProgressMap>({});
  const unsubscribeRef = useRef<(() => void) | null>(null);

  // GMT+5 helpers
  const toGmtPlus5Date = useCallback((d: Date) => {
    // Shift time +5 hours, then take date parts
    const shifted = new Date(d.getTime() + 5 * 60 * 60 * 1000);
    return shifted;
  }, []);
  
  const keyGmtPlus5 = useCallback((d: Date) => {
    const s = toGmtPlus5Date(d);
    // YYYY-MM-DD in local (shifted) calendar
    const y = s.getUTCFullYear();
    const m = String(s.getUTCMonth() + 1).padStart(2, '0');
    const day = String(s.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }, [toGmtPlus5Date]);
  
  const endOfWeekGmt5 = useCallback((d: Date) => {
    const s = toGmtPlus5Date(d);
    const day = s.getUTCDay();
    const diff = 6 - day;
    const end = new Date(Date.UTC(s.getUTCFullYear(), s.getUTCMonth(), s.getUTCDate()));
    end.setUTCDate(end.getUTCDate() + diff);
    return end;
  }, [toGmtPlus5Date]);

  // Realtime listener, limited window (28d)
  useEffect(() => {
    if (!currentUser) return;
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }
    setLoading(true);

    const start = new Date();
    start.setDate(start.getDate() - 27);
    const startKey = keyGmtPlus5(start); // use same key style as storage

    const ref = collection(db, 'users', currentUser.uid, 'progress');
    const qy = query(ref, where('date', '>=', startKey));
    const unsub = onSnapshot(qy, (snap) => {
      const map: HabitProgressMap = {};
      const allowed = new Set(habits.map(h => h.id));
      snap.docs.forEach(doc => {
        const data: any = doc.data();
        if (!allowed.has(data.habitId)) return;
        const p: Progress = {
          id: doc.id,
          habitId: data.habitId,
          date: data.date,
          completed: data.completed,
          notes: data.notes,
          createdAt: data.createdAt as any,
          updatedAt: data.updatedAt as any,
        };
        if (!map[p.habitId]) map[p.habitId] = [];
        map[p.habitId].push(p);
      });
      setProgressByHabit(map);
      setLoading(false);
    }, (e) => {
      console.error('Failed to subscribe to progress:', e);
      setLoading(false);
    });
    unsubscribeRef.current = unsub;
    return () => {
      if (unsubscribeRef.current) unsubscribeRef.current();
    };
  }, [currentUser, habits, keyGmtPlus5]);

  // Derived series
  const dailySeries = useMemo(() => {
    const days = 7;
    const series: any[] = [];
    const today = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = keyGmtPlus5(d);
      let completed = 0;
      habits.forEach(h => {
        const list = progressByHabit[h.id] || [];
        if (list.find(p => p.date === key && p.completed)) completed++;
      });
      series.push({ day: toGmtPlus5Date(d).toLocaleDateString('en-US', { weekday: 'short' }), percentage: habits.length ? Math.round((completed / habits.length) * 100) : 0, completed, total: habits.length });
    }
    return series;
  }, [habits, progressByHabit, keyGmtPlus5, toGmtPlus5Date]);

  const weeklySeries = useMemo(() => {
    const endThis = endOfWeekGmt5(new Date());
    const data: any[] = [];
    for (let w = 3; w >= 0; w--) {
      const end = new Date(endThis);
      end.setUTCDate(end.getUTCDate() - w * 7);
      const start = new Date(end);
      start.setUTCDate(start.getUTCDate() - 6);
      let sumPct = 0;
      for (let d = 0; d < 7; d++) {
        const day = new Date(start);
        day.setUTCDate(start.getUTCDate() + d);
        const key = keyGmtPlus5(day);
        let completed = 0;
        habits.forEach(h => {
          const list = progressByHabit[h.id] || [];
          if (list.find(p => p.date === key && p.completed)) completed++;
        });
        sumPct += habits.length ? Math.round((completed / habits.length) * 100) : 0;
      }
      const pct = Math.round(sumPct / 7);
      const label = `${toGmtPlus5Date(start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${toGmtPlus5Date(end).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
      data.push({ week: label, percentage: pct });
    }
    return data;
  }, [habits, progressByHabit, endOfWeekGmt5, keyGmtPlus5, toGmtPlus5Date]);

  // Summary stats
  const seriesForSummary = range === '7d' ? dailySeries : weeklySeries;
  const overallCompletion = useMemo(() => {
    if (!seriesForSummary.length) return 0;
    let sum = 0, count = 0;
    for (const p of seriesForSummary) {
      if (typeof p?.percentage === 'number') { sum += p.percentage; count++; }
    }
    return count ? Math.round(sum / count) : 0;
  }, [seriesForSummary]);

  const getHabitRate = useCallback((habitId: string) => {
    const list = progressByHabit[habitId] || [];
    if (list.length === 0) return 0;
    const completed = list.filter(p => p.completed).length;
    return Math.round((completed / list.length) * 100);
  }, [progressByHabit]);

  const bestHabit = useMemo(() => {
    if (habits.length === 0) return null as { id: string; name: string; rate: number } | null;
    let best = { id: habits[0].id, name: habits[0].name, rate: getHabitRate(habits[0].id) };
    for (let i = 1; i < habits.length; i++) {
      const r = getHabitRate(habits[i].id);
      if (r > best.rate) best = { id: habits[i].id, name: habits[i].name, rate: r };
    }
    return best;
  }, [habits, getHabitRate]);

  const computeStreak = useCallback((habitId: string) => {
    const list = progressByHabit[habitId] || [];
    const done = new Set(list.filter(p => p.completed).map(p => p.date));
    let streak = 0;
    for (let i = 0; i < 28; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = keyGmtPlus5(d);
      if (done.has(key)) streak++; else break;
    }
    return streak;
  }, [progressByHabit, keyGmtPlus5]);

  const bestStreak = useMemo(() => {
    let max = 0;
    for (const h of habits) {
      const s = computeStreak(h.id);
      if (s > max) max = s;
    }
    return max;
  }, [habits, computeStreak]);

  const pieData = useMemo(() => habits.map(h => ({ name: h.name, value: getHabitRate(h.id), color: h.color })), [habits, getHabitRate]);

  if (!currentUser) return null;

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
      </div>
    );
  }

  const empty = Object.values(progressByHabit).every(arr => !arr || arr.length === 0);

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Progress Overview</h3>
        <div className="bg-gray-100 dark:bg-gray-700 rounded-xl p-1 inline-flex w-max">
          <button className={`px-3 py-1 rounded-lg text-sm focus:outline-none ${range==='7d' ? 'bg-white dark:bg-gray-800 shadow text-blue-600' : 'text-gray-700 dark:text-gray-300'}`} onClick={() => setRange('7d')}>Weekly</button>
          <button className={`px-3 py-1 rounded-lg text-sm focus:outline-none ${range==='4w' ? 'bg-white dark:bg.gray-800 shadow text-blue-600' : 'text-gray-700 dark:text-gray-300'}`} onClick={() => setRange('4w')}>Monthly</button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400">Avg Completion</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{overallCompletion}%</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400">Best Habit</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{bestHabit ? bestHabit.name : '—'}</div>
          {bestHabit && <div className="text-sm text-gray-600 dark:text-gray-400">{bestHabit.rate}% completion</div>}
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400">Best Streak</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{bestStreak} day{bestStreak === 1 ? '' : 's'}</div>
        </div>
      </div>

      {/* Empty state */}
      {empty && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 text-center">
          <p className="text-gray-600 dark:text-gray-400">No progress recorded yet. Check-in your habits to see charts.</p>
        </div>
      )}

      {/* Weekly (last 7 days) */}
      {!empty && range === '7d' && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Last 7 Days (GMT+5)</h4>
          <ResponsiveContainer width="100%" height={300} style={{ outline: 'none' }}>
            <LineChart data={dailySeries}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
              <XAxis dataKey="day" stroke="#9CA3AF" />
              <YAxis domain={[0, 100]} stroke="#9CA3AF" />
              <Tooltip formatter={(v: any) => [`${v}%`, 'Completion']} />
              <Line type="monotone" dataKey="percentage" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Monthly (4 weeks average) */}
      {!empty && range === '4w' && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Last 4 Weeks (GMT+5)</h4>
          <ResponsiveContainer width="100%" height={300} style={{ outline: 'none' }}>
            <BarChart data={weeklySeries}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
              <XAxis dataKey="week" stroke="#9CA3AF" />
              <YAxis domain={[0, 100]} stroke="#9CA3AF" />
              <Tooltip formatter={(v: any) => [`${v}%`, 'Avg Completion']} />
              <Bar dataKey="percentage" fill="#10B981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Overall distribution */}
      {!empty && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Overall Progress Distribution</h4>
          <ResponsiveContainer width="100%" height={300} style={{ outline: 'none' }}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" labelLine={false} outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}%`}>
                {pieData.map((entry, idx) => (
                  <Cell key={`cell-${idx}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
