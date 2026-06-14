'use client';

import { useState } from 'react';
import { BookOpen, Plus, Save, X, Pencil } from 'lucide-react';
import { AppData, Playbook } from '../lib/types';
import { generateId } from '../lib/storage';

const emptyPlaybook: Omit<Playbook, 'id'> = {
  name: '',
  setup: '',
  entry: '',
  stop: '',
  target: '',
  criteria: '',
  grade: 'B',
  examples: '',
};

export default function PlaybookBuilder({
  data,
  update,
}: {
  data: AppData;
  update: (updater: (prev: AppData) => AppData) => void;
}) {
  const [form, setForm] = useState<Omit<Playbook, 'id'>>(emptyPlaybook);
  const [editingId, setEditingId] = useState<string | null>(null);

  function updateField<K extends keyof typeof form>(key: K, value: typeof form[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function savePlaybook() {
    if (!form.name.trim()) return;
    if (editingId) {
      update((prev) => ({
        ...prev,
        playbooks: prev.playbooks.map((p) =>
          p.id === editingId ? { ...form, id: editingId } : p
        ),
      }));
      setEditingId(null);
    } else {
      const newPlaybook: Playbook = { ...form, id: generateId() };
      update((prev) => ({
        ...prev,
        playbooks: [...prev.playbooks, newPlaybook],
      }));
    }
    setForm(emptyPlaybook);
  }

  function editPlaybook(p: Playbook) {
    setForm({
      name: p.name,
      setup: p.setup,
      entry: p.entry,
      stop: p.stop,
      target: p.target,
      criteria: p.criteria,
      grade: p.grade,
      examples: p.examples,
    });
    setEditingId(p.id);
  }

  function deletePlaybook(id: string) {
    update((prev) => ({
      ...prev,
      playbooks: prev.playbooks.filter((p) => p.id !== id),
    }));
    if (editingId === id) {
      setEditingId(null);
      setForm(emptyPlaybook);
    }
  }

  const gradeColors = {
    'A+': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
    'A': 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300',
    'B': 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
    'C': 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300',
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
            <BookOpen size={20} />
          </div>
          <div>
            <h3 className="text-lg font-semibold">
              {editingId ? 'Edit Playbook' : 'Add Playbook'}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Lay one brick perfectly.</p>
          </div>
        </div>
        <p className="mb-5 text-sm text-slate-600 dark:text-slate-400">
          Build one playbook perfectly before adding more. Define every part of the trade.
        </p>

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">Playbook Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g. Backside VWAP Reclaim"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium">Grade</label>
              <select
                value={form.grade}
                onChange={(e) => updateField('grade', e.target.value as Playbook['grade'])}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="A+">A+</option>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
              </select>
            </div>
          </div>

          {[
            { key: 'setup' as const, label: 'Setup / Context', rows: 2 },
            { key: 'entry' as const, label: 'Entry Criteria', rows: 2 },
            { key: 'stop' as const, label: 'Stop Loss Placement', rows: 2 },
            { key: 'target' as const, label: 'Target / Exit', rows: 2 },
            { key: 'criteria' as const, label: 'Confirmation Checklist', rows: 2 },
            { key: 'examples' as const, label: 'Examples / Notes', rows: 3 },
          ].map(({ key, label, rows }) => (
            <div key={key}>
              <label className="mb-2 block text-sm font-medium">{label}</label>
              <textarea
                value={form[key]}
                onChange={(e) => updateField(key, e.target.value)}
                rows={rows}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          ))}
        </div>

        <div className="mt-6 flex gap-2">
          <button
            onClick={savePlaybook}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            <Save size={16} />
            {editingId ? 'Update Playbook' : 'Save Playbook'}
          </button>
          {editingId && (
            <button
              onClick={() => {
                setEditingId(null);
                setForm(emptyPlaybook);
              }}
              className="flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium transition-colors hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <X size={16} />
              Cancel
            </button>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-5 text-lg font-semibold">Your Playbooks</h3>
        <div className="space-y-4">
          {data.playbooks.length === 0 && (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-950">No playbooks yet. Start with one.</p>
          )}
          {data.playbooks.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className={`rounded-lg px-2 py-1 text-xs font-bold ${gradeColors[p.grade]}`}>
                    {p.grade}
                  </span>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">{p.name}</p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => editPlaybook(p)}
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-blue-100 hover:text-blue-600 dark:hover:bg-blue-950/40"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => deletePlaybook(p.id)}
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-950/40"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
              <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {p.setup && <p><span className="font-semibold text-slate-900 dark:text-slate-100">Setup:</span> {p.setup}</p>}
                {p.entry && <p><span className="font-semibold text-slate-900 dark:text-slate-100">Entry:</span> {p.entry}</p>}
                {p.stop && <p><span className="font-semibold text-slate-900 dark:text-slate-100">Stop:</span> {p.stop}</p>}
                {p.target && <p><span className="font-semibold text-slate-900 dark:text-slate-100">Target:</span> {p.target}</p>}
                {p.criteria && <p><span className="font-semibold text-slate-900 dark:text-slate-100">Criteria:</span> {p.criteria}</p>}
                {p.examples && <p><span className="font-semibold text-slate-900 dark:text-slate-100">Examples:</span> {p.examples}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
