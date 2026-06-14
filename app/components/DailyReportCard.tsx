'use client';

import { useState, useEffect } from 'react';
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

  const reportCard = data.reportCards.find((rc) => rc.date === date);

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

  // Sync inputs when switching date
  useEffect(() => {
    if (reportCard) {
      setGrade(reportCard.grade);
      setNotes(reportCard.notes);
    } else {
      setGrade('B');
      setNotes('');
    }
  }, [date, reportCard]);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="mb-4 text-lg font-semibold">Daily Report Card</h3>
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div className="mb-4">
          <label className="mb-2 block text-sm font-medium">Mistakes</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={mistakeInput}
              onChange={(e) => setMistakeInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addMistake()}
              placeholder="What mistake did you make?"
              className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-950"
            />
            <input
              type="text"
              value={categoryInput}
              onChange={(e) => setCategoryInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addMistake()}
              placeholder="Category (e.g. Stop loss)"
              className="sm:w-48 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-950"
            />
            <button
              onClick={addMistake}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Add
            </button>
          </div>
          <div className="mt-3 space-y-2">
            {(reportCard?.mistakes || []).length === 0 && (
              <p className="text-sm text-zinc-500">No mistakes logged for this date.</p>
            )}
            {(reportCard?.mistakes || []).map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-lg bg-zinc-50 p-3 dark:bg-zinc-950"
              >
                <div>
                  <p className="text-sm font-medium">{m.description}</p>
                  <p className="text-xs text-zinc-500">{m.category}</p>
                </div>
                <button
                  onClick={() => removeMistake(m.id)}
                  className="text-xs text-red-500 hover:text-red-600"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Grade</label>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value as DailyReportCard['grade'])}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="A+">A+</option>
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="C">C</option>
              <option value="D">D</option>
            </select>
          </div>
        </div>

        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="What worked? What didn't?"
            className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <button
          onClick={saveReportCard}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Save Report Card
        </button>
      </div>
    </div>
  );
}
