'use client';

import { useState, useEffect, useCallback } from 'react';
import { AppData } from './types';

const STORAGE_KEY = 'trader-development-os-data';

export const defaultData: AppData = {
  reportCards: [],
  diagnoses: [],
  smallWins: [],
  playbooks: [],
  focusGoals: [],
  frictionLogs: [],
};

export function loadData(): AppData {
  if (typeof window === 'undefined') return defaultData;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData;
    const parsed = JSON.parse(raw);
    return { ...defaultData, ...parsed };
  } catch {
    return defaultData;
  }
}

export function saveData(data: AppData): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useAppData() {
  const [data, setData] = useState<AppData>(defaultData);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setData(loadData());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      saveData(data);
    }
  }, [data, mounted]);

  const update = useCallback((updater: (prev: AppData) => AppData) => {
    setData((prev) => {
      const next = updater(prev);
      return next;
    });
  }, []);

  return { data, update, mounted };
}
