'use client';

import { useState } from 'react';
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

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="mb-2 text-lg font-semibold">
          {editingId ? 'Edit Playbook' : 'Add Playbook'}
        </h3>
        <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
          Build one playbook perfectly before adding more. Define every part of the trade.
        </p>

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Playbook Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g. Backside VWAP Reclaim"
                className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Grade</label>
              <select
                value={form.grade}
                onChange={(e) => updateField('grade', e.target.value as Playbook['grade'])}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-950"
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
              <label className="mb-1 block text-sm font-medium">{label}</label>
              <textarea
                value={form[key]}
                onChange={(e) => updateField(key, e.target.value)}
                rows={rows}
                className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          ))}
        </div>

        <div className="mt-4 flex gap-2">
          <button
            onClick={savePlaybook}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            {editingId ? 'Update Playbook' : 'Save Playbook'}
          </button>
          {editingId && (
            <button
              onClick={() => {
                setEditingId(null);
                setForm(emptyPlaybook);
              }}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="mb-4 text-lg font-semibold">Your Playbooks</h3>
        <div className="space-y-4">
          {data.playbooks.length === 0 && (
            <p className="text-sm text-zinc-500">No playbooks yet. Start with one.</p>
          )}
          {data.playbooks.map((p) => (
            <div
              key={p.id}
              className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
            >
              <div className="mb-2 flex items-start justify-between">
                <div>
                  <p className="font-semibold">{p.name}</p>
                  <span className="inline-block rounded bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {p.grade} setup
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => editPlaybook(p)}
                    className="text-xs text-blue-600 hover:text-blue-700"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deletePlaybook(p.id)}
                    className="text-xs text-red-500 hover:text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div className="space-y-1 text-sm text-zinc-700 dark:text-zinc-300">
                {p.setup && <p><span className="font-medium">Setup:</span> {p.setup}</p>}
                {p.entry && <p><span className="font-medium">Entry:</span> {p.entry}</p>}
                {p.stop && <p><span className="font-medium">Stop:</span> {p.stop}</p>}
                {p.target && <p><span className="font-medium">Target:</span> {p.target}</p>}
                {p.criteria && <p><span className="font-medium">Criteria:</span> {p.criteria}</p>}
                {p.examples && <p><span className="font-medium">Examples:</span> {p.examples}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
