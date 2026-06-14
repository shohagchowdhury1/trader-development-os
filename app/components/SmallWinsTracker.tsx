'use client';

import { useState, useMemo } from 'react';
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
      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="mb-2 text-lg font-semibold">Log a Small Win</h3>
        <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
          A small win is one mistake eliminated or one rule followed. Stack them.
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addWin()}
            placeholder="e.g. Took my stop without hesitation today"
            className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-950"
          />
          <button
            onClick={addWin}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Add Win
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-500">Current Streak</p>
          <p className="text-3xl font-bold text-blue-600">{streak} day{streak !== 1 ? 's' : ''}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-500">Total Small Wins</p>
          <p className="text-3xl font-bold text-emerald-600">{data.smallWins.length}</p>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="mb-4 text-lg font-semibold">Last 7 Days</h3>
        <div className="flex items-end gap-2">
          {Object.entries(weeklyWins).map(([date, count]) => (
            <div key={date} className="flex flex-1 flex-col items-center gap-1">
              <div
                className="w-full rounded-t bg-blue-500"
                style={{ height: `${(count / maxDay) * 100}px` }}
              />
              <p className="text-xs text-zinc-500">
                {new Date(date).toLocaleDateString(undefined, { weekday: 'narrow' })}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="mb-4 text-lg font-semibold">Recent Wins</h3>
        <div className="space-y-2">
          {data.smallWins.length === 0 && (
            <p className="text-sm text-zinc-500">No wins logged yet.</p>
          )}
          {data.smallWins.slice(0, 20).map((w) => (
            <div
              key={w.id}
              className="flex items-center justify-between rounded-lg bg-zinc-50 p-3 dark:bg-zinc-950"
            >
              <p className="text-sm">{w.description}</p>
              <div className="flex items-center gap-3">
                <span className="text-xs text-zinc-500">
                  {new Date(w.date).toLocaleDateString()}
                </span>
                <button
                  onClick={() => deleteWin(w.id)}
                  className="text-xs text-red-500 hover:text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
