'use client';

import { useState } from 'react';
import { AppData, FiveWhysDiagnosis } from '../lib/types';
import { generateId } from '../lib/storage';

export default function FiveWhysAnalyzer({
  data,
  update,
}: {
  data: AppData;
  update: (updater: (prev: AppData) => AppData) => void;
}) {
  const [mistake, setMistake] = useState('');
  const [whys, setWhys] = useState(['', '', '', '', '']);
  const [solution, setSolution] = useState('');
  const [rule, setRule] = useState('');

  function updateWhy(index: number, value: string) {
    const next = [...whys];
    next[index] = value;
    setWhys(next);
  }

  function saveDiagnosis() {
    if (!mistake.trim()) return;
    const diagnosis: FiveWhysDiagnosis = {
      id: generateId(),
      mistake: mistake.trim(),
      whys: whys.map((w) => w.trim()),
      solution: solution.trim(),
      rule: rule.trim(),
      createdAt: new Date().toISOString(),
    };
    update((prev) => ({
      ...prev,
      diagnoses: [diagnosis, ...prev.diagnoses],
    }));
    setMistake('');
    setWhys(['', '', '', '', '']);
    setSolution('');
    setRule('');
  }

  function deleteDiagnosis(id: string) {
    update((prev) => ({
      ...prev,
      diagnoses: prev.diagnoses.filter((d) => d.id !== id),
    }));
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="mb-2 text-lg font-semibold">5 Whys Diagnosis</h3>
        <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
          Don't jump to a solution. Ask why five times to find the root cause of your #1 mistake.
        </p>

        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium">The Mistake</label>
          <input
            type="text"
            value={mistake}
            onChange={(e) => setMistake(e.target.value)}
            placeholder="e.g. I didn't respect my stop loss"
            className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div className="mb-4 space-y-3">
          {whys.map((why, i) => (
            <div key={i}>
              <label className="mb-1 block text-sm font-medium">Why {i + 1}?</label>
              <input
                type="text"
                value={why}
                onChange={(e) => updateWhy(i, e.target.value)}
                placeholder={`Answer why ${i + 1}`}
                className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          ))}
        </div>

        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium">Root-Cause Solution</label>
          <textarea
            value={solution}
            onChange={(e) => setSolution(e.target.value)}
            rows={2}
            placeholder="What is the real solution based on the 5th why?"
            className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium">Trading Rule</label>
          <input
            type="text"
            value={rule}
            onChange={(e) => setRule(e.target.value)}
            placeholder="Write the exact rule you will follow next time"
            className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <button
          onClick={saveDiagnosis}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Save Diagnosis
        </button>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="mb-4 text-lg font-semibold">Saved Diagnoses</h3>
        <div className="space-y-4">
          {data.diagnoses.length === 0 && (
            <p className="text-sm text-zinc-500">No diagnoses saved yet.</p>
          )}
          {data.diagnoses.map((d) => (
            <div
              key={d.id}
              className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-950"
            >
              <div className="mb-2 flex items-start justify-between">
                <p className="font-medium">{d.mistake}</p>
                <button
                  onClick={() => deleteDiagnosis(d.id)}
                  className="text-xs text-red-500 hover:text-red-600"
                >
                  Delete
                </button>
              </div>
              <ol className="mb-3 list-decimal pl-4 text-sm text-zinc-700 dark:text-zinc-300">
                {d.whys.map((w, i) =>
                  w ? <li key={i}>{w}</li> : null
                )}
              </ol>
              {d.solution && (
                <p className="mb-1 text-sm">
                  <span className="font-medium">Solution:</span> {d.solution}
                </p>
              )}
              {d.rule && (
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  <span className="font-medium">Rule:</span> {d.rule}
                </p>
              )}
              <p className="mt-2 text-xs text-zinc-500">
                {new Date(d.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
