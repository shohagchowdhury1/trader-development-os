'use client';

import { useState } from 'react';
import { HelpCircle, Save, Trash2, Lightbulb, FileText } from 'lucide-react';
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
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
            <HelpCircle size={20} />
          </div>
          <div>
            <h3 className="text-lg font-semibold">5 Whys Diagnosis</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Diagnose before solving.</p>
          </div>
        </div>
        <p className="mb-5 text-sm text-slate-600 dark:text-slate-400">
          Don't jump to a solution. Ask why five times to find the root cause of your #1 mistake.
        </p>

        <div className="mb-5">
          <label className="mb-2 block text-sm font-medium">The Mistake</label>
          <input
            type="text"
            value={mistake}
            onChange={(e) => setMistake(e.target.value)}
            placeholder="e.g. I didn't respect my stop loss"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <div className="mb-5 space-y-4">
          {whys.map((why, i) => (
            <div key={i}>
              <label className="mb-2 block text-sm font-medium">Why {i + 1}?</label>
              <input
                type="text"
                value={why}
                onChange={(e) => updateWhy(i, e.target.value)}
                placeholder={`Answer why ${i + 1}`}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          ))}
        </div>

        <div className="mb-5">
          <label className="mb-2 flex items-center gap-2 text-sm font-medium">
            <Lightbulb size={16} />
            Root-Cause Solution
          </label>
          <textarea
            value={solution}
            onChange={(e) => setSolution(e.target.value)}
            rows={3}
            placeholder="What is the real solution based on the 5th why?"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <div className="mb-6">
          <label className="mb-2 flex items-center gap-2 text-sm font-medium">
            <FileText size={16} />
            Trading Rule
          </label>
          <input
            type="text"
            value={rule}
            onChange={(e) => setRule(e.target.value)}
            placeholder="Write the exact rule you will follow next time"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <button
          onClick={saveDiagnosis}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          <Save size={16} />
          Save Diagnosis
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-5 text-lg font-semibold">Saved Diagnoses</h3>
        <div className="space-y-4">
          {data.diagnoses.length === 0 && (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-950">No diagnoses saved yet.</p>
          )}
          {data.diagnoses.map((d) => (
            <div
              key={d.id}
              className="rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="mb-3 flex items-start justify-between">
                <p className="font-medium text-slate-900 dark:text-slate-100">{d.mistake}</p>
                <button
                  onClick={() => deleteDiagnosis(d.id)}
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-950/40"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <ol className="mb-3 list-decimal space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
                {d.whys.map((w, i) =>
                  w ? <li key={i}>{w}</li> : null
                )}
              </ol>
              {d.solution && (
                <p className="mb-2 text-sm">
                  <span className="font-medium text-slate-900 dark:text-slate-100">Solution:</span>{' '}
                  <span className="text-slate-700 dark:text-slate-300">{d.solution}</span>
                </p>
              )}
              {d.rule && (
                <div className="rounded-lg bg-blue-100 p-3 text-sm text-blue-800 dark:bg-blue-950/40 dark:text-blue-200">
                  <span className="font-medium">Rule:</span> {d.rule}
                </div>
              )}
              <p className="mt-3 text-xs text-slate-500">
                {new Date(d.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
