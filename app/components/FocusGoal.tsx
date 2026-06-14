'use client';

import { useState } from 'react';
import { Target, AlertCircle, Plus, Trash2 } from 'lucide-react';
import { AppData, FocusGoal, FrictionLog } from '../lib/types';
import { generateId } from '../lib/storage';

export default function FocusGoalSection({
  data,
  update,
}: {
  data: AppData;
  update: (updater: (prev: AppData) => AppData) => void;
}) {
  const [goalInput, setGoalInput] = useState('');
  const [frictionInput, setFrictionInput] = useState('');

  const activeGoal = data.focusGoals.find((g) => g.active);

  function addGoal() {
    if (!goalInput.trim()) return;
    update((prev) => ({
      ...prev,
      focusGoals: prev.focusGoals.map((g) => ({ ...g, active: false })).concat({
        id: generateId(),
        goal: goalInput.trim(),
        active: true,
        createdAt: new Date().toISOString(),
      }),
    }));
    setGoalInput('');
  }

  function logFriction() {
    if (!frictionInput.trim() || !activeGoal) return;
    update((prev) => ({
      ...prev,
      frictionLogs: [
        {
          id: generateId(),
          description: frictionInput.trim(),
          goalId: activeGoal.id,
          date: new Date().toISOString(),
        },
        ...prev.frictionLogs,
      ],
    }));
    setFrictionInput('');
  }

  const goalLogs = data.frictionLogs
    .filter((l) => l.goalId === activeGoal?.id)
    .slice(0, 10);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
            <Target size={20} />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Current Focus Goal</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">One goal at a time.</p>
          </div>
        </div>
        <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
          Pick the one mistake that, if fixed, would move the needle most. Work on only one goal at a time.
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={goalInput}
            onChange={(e) => setGoalInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addGoal()}
            placeholder="e.g. Stop taking B setups when market is choppy"
            className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
          />
          <button
            onClick={addGoal}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            <Plus size={16} />
            Set
          </button>
        </div>
        {activeGoal ? (
          <div className="mt-5 rounded-xl bg-amber-50 p-4 dark:bg-amber-950/30">
            <div className="flex items-start gap-3">
              <Target size={18} className="mt-0.5 text-amber-600 dark:text-amber-400" />
              <div>
                <p className="font-medium text-amber-900 dark:text-amber-100">{activeGoal.goal}</p>
                <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">
                  Started {new Date(activeGoal.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-5 flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400">
            <AlertCircle size={18} />
            No active focus goal. Set one above to get started.
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertCircle size={20} />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Friction Log</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Friction is information.</p>
          </div>
        </div>
        <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
          When you hit resistance implementing your goal, log it. This is where growth lives.
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={frictionInput}
            onChange={(e) => setFrictionInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && logFriction()}
            placeholder="What friction did you experience today?"
            disabled={!activeGoal}
            className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950"
          />
          <button
            onClick={logFriction}
            disabled={!activeGoal}
            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-50 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
          >
            Log
          </button>
        </div>
        <div className="mt-5 space-y-3">
          {goalLogs.length === 0 && (
            <p className="text-sm text-slate-500">No friction logged yet.</p>
          )}
          {goalLogs.map((log) => (
            <div
              key={log.id}
              className="flex items-start justify-between rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-950"
            >
              <p>{log.description}</p>
              <p className="shrink-0 text-xs text-slate-400">
                {new Date(log.date).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
