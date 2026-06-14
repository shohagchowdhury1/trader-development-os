'use client';

import { useState } from 'react';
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
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="mb-2 text-lg font-semibold">Current Focus Goal</h3>
        <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
          Pick the one mistake that, if fixed, would move the needle most. Work on only one goal at a time.
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={goalInput}
            onChange={(e) => setGoalInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addGoal()}
            placeholder="e.g. Stop taking B setups when market is choppy"
            className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-950"
          />
          <button
            onClick={addGoal}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Set Focus
          </button>
        </div>
        {activeGoal && (
          <div className="mt-4 rounded-lg bg-amber-50 p-4 dark:bg-amber-950/30">
            <p className="font-medium text-amber-900 dark:text-amber-100">{activeGoal.goal}</p>
            <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">
              Started {new Date(activeGoal.createdAt).toLocaleDateString()}
            </p>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="mb-2 text-lg font-semibold">Friction Log</h3>
        <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
          When you hit resistance implementing your goal, log it. Friction is information.
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={frictionInput}
            onChange={(e) => setFrictionInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && logFriction()}
            placeholder="What friction did you experience today?"
            disabled={!activeGoal}
            className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950"
          />
          <button
            onClick={logFriction}
            disabled={!activeGoal}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Log
          </button>
        </div>
        <div className="mt-4 space-y-2">
          {goalLogs.length === 0 && (
            <p className="text-sm text-zinc-500">No friction logged yet.</p>
          )}
          {goalLogs.map((log) => (
            <div
              key={log.id}
              className="rounded-lg bg-zinc-50 p-3 text-sm dark:bg-zinc-950"
            >
              <p>{log.description}</p>
              <p className="mt-1 text-xs text-zinc-500">
                {new Date(log.date).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
