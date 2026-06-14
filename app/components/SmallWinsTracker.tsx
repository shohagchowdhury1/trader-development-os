'use client';

import { useState, useMemo } from 'react';
import { Trophy, Plus, Trash2, Flame } from 'lucide-react';
import { AppData, SmallWin } from '../lib/types';
import { generateId } from '../lib/storage';

export default function SmallWinsTracker({
  data,
  update,
}: {
  data: AppData;
  update: (updater: (prev: AppData) => AppData) => void;
}) {
  const [description, setDescription] = useState('');

  function addWin() {
    if (!description.trim()) return;
    const win: SmallWin = {
      id: generateId(),
      description: description.trim(),
      date: new Date().toISOString(),
    };
    update((prev) => ({
      ...prev,
      smallWins: [win, ...prev.smallWins],
    }));
    setDescription('');
  }

  function deleteWin(id: string) {
    update((prev) => ({
      ...prev,
      smallWins: prev.smallWins.filter((w) => w.id !== id),
    }));
  }

  const streak = useMemo(() => {
    const dates = Array.from(
      new Set(
        data.smallWins.map((w) => new Date(w.date).toISOString().split('T')[0])
      )
    ).sort();
    if (dates.length === 0) return 0;
    const today = new Date().toISOString().split('T')[0];
    if (dates[dates.length - 1] !== today) return 0;
    let count = 1;
    for (let i = dates.length - 2; i >= 0; i--) {
      const prevDate = new Date(dates[i + 1]);
      const currDate = new Date(dates[i]);
      const diff = (prevDate.getTime() - currDate.getTime()) / (1000 * 60 * 60 * 24);
      if (diff === 1) {
        count++;
      } else {
        break;
      }
    }
    return count;
  }, [data.smallWins]);

  const weeklyWins = useMemo(() => {
    const counts: Record<string, number> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      counts[key] = 0;
    }
    data.smallWins.forEach((w) => {
      const key = new Date(w.date).toISOString().split('T')[0];
      if (counts[key] !== undefined) counts[key]++;
    });
    return counts;
  }, [data.smallWins]);

  const maxDay = Math.max(...Object.values(weeklyWins), 1);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300">
            <Flame size={20} />
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Current Streak</p>
          <p className="text-3xl font-bold tracking-tight text-orange-600 dark:text-orange-400">
            {streak}d
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
            <Trophy size={20} />
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Total Wins</p>
          <p className="text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
            {data.smallWins.length}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
            <Plus size={20} />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Log a Small Win</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">One mistake eliminated = one win.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addWin()}
            placeholder="e.g. Took my stop without hesitation today"
            className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
          />
          <button
            onClick={addWin}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
          >
            <Plus size={16} />
            Win
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-5 text-lg font-semibold">Last 7 Days</h3>
        <div className="flex items-end gap-3">
          {Object.entries(weeklyWins).map(([date, count]) => (
            <div key={date} className="flex flex-1 flex-col items-center gap-2">
              <div className="relative w-full">
                <div
                  className="w-full rounded-t-lg bg-emerald-500 transition-all"
                  style={{ height: `${(count / maxDay) * 120}px` }}
                />
              </div>
              <p className="text-xs font-medium text-slate-500">
                {new Date(date).toLocaleDateString(undefined, { weekday: 'narrow' })}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-5 text-lg font-semibold">Recent Wins</h3>
        <div className="space-y-2">
          {data.smallWins.length === 0 && (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-950">No wins logged yet.</p>
          )}
          {data.smallWins.slice(0, 20).map((w) => (
            <div
              key={w.id}
              className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                  <Trophy size={14} />
                </div>
                <p className="text-sm font-medium">{w.description}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400">
                  {new Date(w.date).toLocaleDateString()}
                </span>
                <button
                  onClick={() => deleteWin(w.id)}
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-950/40"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
