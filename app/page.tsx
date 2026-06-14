'use client';

import { useState } from 'react';
import { useAppData } from './lib/storage';
import DailyReportCard from './components/DailyReportCard';
import FiveWhysAnalyzer from './components/FiveWhysAnalyzer';
import SmallWinsTracker from './components/SmallWinsTracker';
import PlaybookBuilder from './components/PlaybookBuilder';
import FocusGoalSection from './components/FocusGoal';

const tabs = [
  { id: 'focus', label: 'Focus Goal' },
  { id: 'report', label: 'Daily Report Card' },
  { id: 'whys', label: '5 Whys' },
  { id: 'wins', label: 'Small Wins' },
  { id: 'playbooks', label: 'Playbooks' },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState('focus');
  const { data, update, mounted } = useAppData();

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-zinc-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-6 dark:bg-zinc-950">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8">
          <h1 className="text-2xl font-bold sm:text-3xl">Trader Development OS</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            SMB Momentum Model — stack small wins, eliminate mistakes, build momentum.
          </p>
        </header>

        <nav className="mb-6 flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'bg-white text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <main>
          {activeTab === 'focus' && <FocusGoalSection data={data} update={update} />}
          {activeTab === 'report' && <DailyReportCard data={data} update={update} />}
          {activeTab === 'whys' && <FiveWhysAnalyzer data={data} update={update} />}
          {activeTab === 'wins' && <SmallWinsTracker data={data} update={update} />}
          {activeTab === 'playbooks' && <PlaybookBuilder data={data} update={update} />}
        </main>
      </div>
    </div>
  );
}
