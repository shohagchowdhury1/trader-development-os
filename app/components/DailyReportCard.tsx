'use client';

import { useState, useEffect } from 'react';
import { ClipboardList, Plus, Trash2, Save } from 'lucide-react';
import { AppData, DailyReportCard, Mistake } from '../lib/types';
import { generateId } from '../lib/storage';

const todayIso = () => new Date().toISOString().split('T')[0];

export default function DailyReportCardSection({
  data,
  update,
}: {
  data: AppData;
  update: (updater: (prev: AppData) => AppData) => void;
}) {
  const [date, setDate] = useState(todayIso());
  const [mistakeInput, setMistakeInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('');
  const [notes, setNotes] = useState('');
  const [grade, setGrade] = useState<DailyReportCard['grade']>('B');
  const [saved, setSaved] = useState(false);

  const reportCard = data.reportCards.find((rc) => rc.date === date);

  useEffect(() => {
    if (reportCard) {
      setGrade(reportCard.grade);
      setNotes(reportCard.notes);
    } else {
      setGrade('B');
      setNotes('');
    }
  }, [date, reportCard]);

  function saveReportCard() {
    const mistakes = reportCard?.mistakes || [];
    const payload: DailyReportCard = {
      id: reportCard?.id || generateId(),
      date,
      mistakes,
      grade,
      notes,
    };
    update((prev) => ({
      ...prev,
      reportCards: [
        ...prev.reportCards.filter((rc) => rc.date !== date),
        payload,
      ],
    }));
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  function addMistake() {
    if (!mistakeInput.trim()) return;
    const newMistake: Mistake = {
      id: generateId(),
      description: mistakeInput.trim(),
      category: categoryInput.trim() || 'General',
      date,
    };
    const existing = reportCard || {
      id: generateId(),
      date,
      mistakes: [],
      grade: 'B',
      notes: '',
    };
    update((prev) => ({
      ...prev,
      reportCards: [
        ...prev.reportCards.filter((rc) => rc.date !== date),
        { ...existing, mistakes: [...existing.mistakes, newMistake] },
      ],
    }));
    setMistakeInput('');
    setCategoryInput('');
  }

  function removeMistake(id: string) {
    if (!reportCard) return;
    update((prev) => ({
      ...prev,
      reportCards: prev.reportCards.map((rc) =>
        rc.date === date
          ? { ...rc, mistakes: rc.mistakes.filter((m) => m.id !== id) }
          : rc
      ),
    }));
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300">
          <ClipboardList size={20} />
        </div>
        <div>
          <h3 className="text-lg font-semibold">Daily Report Card</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Log mistakes without judgment.</p>
        </div>
      </div>

      <div className="mb-6">
        <label className="mb-2 block text-sm font-medium">Date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
        />
      </div>

      <div className="mb-6">
        <label className="mb-2 block text-sm font-medium">Mistakes</label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={mistakeInput}
            onChange={(e) => setMistakeInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addMistake()}
            placeholder="What mistake did you make?"
            className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            type="text"
            value={categoryInput}
            onChange={(e) => setCategoryInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addMistake()}
            placeholder="Category"
            className="sm:w-48 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
          />
          <button
            onClick={addMistake}
            className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
          >
            <Plus size={16} />
            Add
          </button>
        </div>
        <div className="mt-4 space-y-2">
          {(reportCard?.mistakes || []).length === 0 && (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-950">No mistakes logged for this date.</p>
          )}
          {(reportCard?.mistakes || []).map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950"
            >
              <div>
                <p className="text-sm font-medium">{m.description}</p>
                <span className="mt-1 inline-block rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {m.category}
                </span>
              </div>
              <button
                onClick={() => removeMistake(m.id)}
                className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-950/40"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium">Grade</label>
          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value as DailyReportCard['grade'])}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="A+">A+</option>
            <option value="A">A</option>
            <option value="B">B</option>
            <option value="C">C</option>
            <option value="D">D</option>
          </select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="What worked? What didn't?"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
      </div>

      <button
        onClick={saveReportCard}
        className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
      >
        <Save size={16} />
        {saved ? 'Saved!' : 'Save Report Card'}
      </button>
    </div>
  );
}
