'use client';

import { useState, useMemo } from 'react';
import {
  Target,
  ClipboardList,
  HelpCircle,
  Trophy,
  BookOpen,
  BarChart3,
  TrendingUp,
  Activity,
} from 'lucide-react';
import { useAppData } from './lib/storage';
import DailyReportCard from './components/DailyReportCard';
import FiveWhysAnalyzer from './components/FiveWhysAnalyzer';
import SmallWinsTracker from './components/SmallWinsTracker';
import PlaybookBuilder from './components/PlaybookBuilder';
import FocusGoalSection from './components/FocusGoal';

const tabs = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'focus', label: 'Focus Goal', icon: Target },
  { id: 'report', label: 'Daily Report Card', icon: ClipboardList },
  { id: 'whys', label: '5 Whys', icon: HelpCircle },
  { id: 'wins', label: 'Small Wins', icon: Trophy },
  { id: 'playbooks', label: 'Playbooks', icon: BookOpen },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState('overview');
  const { data, update, mounted } = useAppData();

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayCard = data.reportCards.find((rc) => rc.date === today);
    const winDates = new Set(data.smallWins.map((w) => w.date.split('T')[0]));
    let streak = 0;
    for (let i = 0; i < 365; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      if (winDates.has(key)) {
        streak++;
      } else if (i === 0) {
        continue;
      } else {
        break;
      }
    }
    return {
      totalWins: data.smallWins.length,
      totalDiagnoses: data.diagnoses.length,
      totalPlaybooks: data.playbooks.length,
      streak,
      todayMistakes: todayCard?.mistakes.length || 0,
    };
  }, [data]);

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <aside className="fixed left-0 top-0 z-10 hidden h-full w-64 flex-col border-r border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:flex">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
            <TrendingUp size={20} />
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight">Trader OS</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Momentum Model</p>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="rounded-xl bg-slate-100 p-4 dark:bg-slate-800">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Current Streak</p>
          <p className="text-2xl font-bold text-blue-600">{stats.streak}d</p>
        </div>
      </aside>

      <main className="lg:ml-64">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 px-6 py-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">
                {tabs.find((t) => t.id === activeTab)?.label}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {activeTab === 'overview' && 'Your trading development at a glance.'}
                {activeTab === 'focus' && 'One goal. One fix. No distractions.'}
                {activeTab === 'report' && 'Log mistakes without judgment.'}
                {activeTab === 'whys' && 'Diagnose before solving.'}
                {activeTab === 'wins' && 'Stack small wins to build momentum.'}
                {activeTab === 'playbooks' && 'Build one playbook perfectly.'}
              </p>
            </div>
          </div>
        </header>

        <div className="lg:hidden">
          <nav className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon size={14} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Small Wins" value={stats.totalWins} icon={Trophy} color="emerald" />
                <StatCard label="5 Whys Diagnoses" value={stats.totalDiagnoses} icon={HelpCircle} color="blue" />
                <StatCard label="Playbooks" value={stats.totalPlaybooks} icon={BookOpen} color="violet" />
                <StatCard label="Today's Mistakes" value={stats.todayMistakes} icon={Activity} color="rose" />
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="mb-4 text-lg font-semibold">Next Steps</h3>
                  <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
                    <li className="flex items-start gap-3">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">1</span>
                      Set your current focus goal.
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">2</span>
                      Fill out today's Daily Report Card.
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">3</span>
                      Diagnose your #1 mistake with the 5 Whys.
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">4</span>
                      Log a small win when you follow your new rule.
                    </li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="mb-4 text-lg font-semibold">Principle of the Day</h3>
                  <blockquote className="border-l-4 border-blue-500 pl-4 italic text-slate-700 dark:text-slate-300">
                    "The goal is not a click moment. It is stacking small wins until the P&L curve naturally follows."
                  </blockquote>
                </div>
              </div>
            </div>
          )}
          {activeTab === 'focus' && <FocusGoalSection data={data} update={update} />}
          {activeTab === 'report' && <DailyReportCard data={data} update={update} />}
          {activeTab === 'whys' && <FiveWhysAnalyzer data={data} update={update} />}
          {activeTab === 'wins' && <SmallWinsTracker data={data} update={update} />}
          {activeTab === 'playbooks' && <PlaybookBuilder data={data} update={update} />}
        </div>
      </main>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: 'emerald' | 'blue' | 'violet' | 'rose';
}) {
  const iconColors = {
    emerald: 'text-emerald-600 dark:text-emerald-400',
    blue: 'text-blue-600 dark:text-blue-400',
    violet: 'text-violet-600 dark:text-violet-400',
    rose: 'text-rose-600 dark:text-rose-400',
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
        <Icon size={20} className={iconColors[color]} />
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      <p className="text-3xl font-bold tracking-tight">{value}</p>
    </div>
  );
}
