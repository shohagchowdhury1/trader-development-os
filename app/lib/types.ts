export interface Mistake {
  id: string;
  description: string;
  category: string;
  date: string;
}

export interface DailyReportCard {
  id: string;
  date: string;
  mistakes: Mistake[];
  grade: 'A+' | 'A' | 'B' | 'C' | 'D';
  notes: string;
}

export interface FiveWhysDiagnosis {
  id: string;
  mistake: string;
  whys: string[];
  solution: string;
  rule: string;
  createdAt: string;
}

export interface SmallWin {
  id: string;
  description: string;
  relatedMistakeId?: string;
  date: string;
}

export interface Playbook {
  id: string;
  name: string;
  setup: string;
  entry: string;
  stop: string;
  target: string;
  criteria: string;
  grade: 'A+' | 'A' | 'B' | 'C';
  examples: string;
}

export interface FocusGoal {
  id: string;
  goal: string;
  active: boolean;
  createdAt: string;
}

export interface FrictionLog {
  id: string;
  description: string;
  goalId: string;
  date: string;
}

export interface AppData {
  reportCards: DailyReportCard[];
  diagnoses: FiveWhysDiagnosis[];
  smallWins: SmallWin[];
  playbooks: Playbook[];
  focusGoals: FocusGoal[];
  frictionLogs: FrictionLog[];
}
