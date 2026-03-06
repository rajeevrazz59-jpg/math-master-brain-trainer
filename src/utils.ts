import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Difficulty, GameMode, ScoreEntry, DailyStatus, GameSettings, GlobalScoreEntry } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const LEADERBOARD_KEY = 'math_master_leaderboard';
const DAILY_STATUS_KEY = 'math_master_daily_status';
const SETTINGS_KEY = 'math_master_settings';

const safeLocalStorage = {
  getItem: (key: string) => {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn('LocalStorage access failed:', e);
      return null;
    }
  },
  setItem: (key: string, value: string) => {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn('LocalStorage write failed:', e);
    }
  }
};

export function getTodayDateString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function getDailyStatus(): DailyStatus {
  const data = safeLocalStorage.getItem(DAILY_STATUS_KEY);
  const today = getTodayDateString();
  
  if (!data) {
    return { date: today, completed: false, streak: 0 };
  }
  
  try {
    const status: DailyStatus = JSON.parse(data);
    
    // Reset if it's a new day
    if (status.date !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
      
      // Streak continues if last completed was yesterday
      const newStreak = status.lastCompletedDate === yesterdayStr ? status.streak : 0;
      
      return { date: today, completed: false, streak: newStreak, lastCompletedDate: status.lastCompletedDate };
    }
    
    return status;
  } catch (e) {
    console.error('Failed to parse daily status:', e);
    return { date: today, completed: false, streak: 0 };
  }
}

export function completeDailyChallenge() {
  const status = getDailyStatus();
  if (status.completed) return;
  
  const today = getTodayDateString();
  const newStatus: DailyStatus = {
    ...status,
    completed: true,
    streak: status.streak + 1,
    lastCompletedDate: today
  };
  
  safeLocalStorage.setItem(DAILY_STATUS_KEY, JSON.stringify(newStatus));
}

// Simple seeded random for deterministic daily puzzles
export function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export function generateDailyProblem(index: number, dateStr: string): { expression: string; answer: number } {
  // Create a seed from date and index
  const seed = dateStr.split('-').reduce((acc, val) => acc + parseInt(val), 0) + index * 100;
  const rand = seededRandom(seed);
  
  const ops = ['+', '-', '*', '/'];
  const op = ops[Math.floor(rand * 4)];
  
  let a, b, answer;
  const level = 3 + index; // Difficulty increases with problem index
  
  switch (op) {
    case '+':
      a = Math.floor(seededRandom(seed + 1) * (10 * level)) + 1;
      b = Math.floor(seededRandom(seed + 2) * (10 * level)) + 1;
      answer = a + b;
      break;
    case '-':
      a = Math.floor(seededRandom(seed + 1) * (10 * level)) + 10;
      b = Math.floor(seededRandom(seed + 2) * a) + 1;
      answer = a - b;
      break;
    case '*':
      a = Math.floor(seededRandom(seed + 1) * (5 + level)) + 1;
      b = Math.floor(seededRandom(seed + 2) * (5 + level)) + 1;
      answer = a * b;
      break;
    case '/':
    default:
      answer = Math.floor(seededRandom(seed + 1) * (5 + level)) + 1;
      b = Math.floor(seededRandom(seed + 2) * (5 + level)) + 1;
      a = answer * b;
      break;
  }
  
  const expression = op === '*' ? `${a} × ${b}` : op === '/' ? `${a} ÷ ${b}` : `${a} ${op} ${b}`;
  return { expression, answer };
}

export function getLeaderboard(): ScoreEntry[] {
  const data = safeLocalStorage.getItem(LEADERBOARD_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch (e) {
    console.error('Failed to parse leaderboard:', e);
    return [];
  }
}

export function saveScore(score: number, mode: GameMode, difficulty: Difficulty) {
  const leaderboard = getLeaderboard();
  const newEntry: ScoreEntry = {
    id: Math.random().toString(36).substr(2, 9),
    score,
    mode,
    difficulty,
    date: new Date().toISOString(),
  };
  
  leaderboard.push(newEntry);
  // Sort by score descending and keep top 10 per mode/difficulty
  leaderboard.sort((a, b) => b.score - a.score);
  
  safeLocalStorage.setItem(LEADERBOARD_KEY, JSON.stringify(leaderboard));
}

export function getTopScores(mode: GameMode, difficulty: Difficulty, limit = 5): ScoreEntry[] {
  return getLeaderboard()
    .filter(entry => entry.mode === mode && entry.difficulty === difficulty)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export const DEFAULT_SETTINGS: GameSettings = {
  userId: Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
  volume: 0.5,
  animationIntensity: 'MEDIUM',
  soundEnabled: true,
  username: `Player_${Math.floor(Math.random() * 1000)}`
};

export function getSettings(): GameSettings {
  const data = safeLocalStorage.getItem(SETTINGS_KEY);
  if (!data) {
    // Save default settings if none exist
    saveSettings(DEFAULT_SETTINGS);
    return DEFAULT_SETTINGS;
  }
  try {
    const settings = { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
    // Ensure userId exists for existing users
    if (!settings.userId) {
      settings.userId = DEFAULT_SETTINGS.userId;
      saveSettings(settings);
    }
    return settings;
  } catch (e) {
    console.error('Failed to parse settings:', e);
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings) {
  safeLocalStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export async function getGlobalLeaderboard(mode?: GameMode, difficulty?: Difficulty): Promise<GlobalScoreEntry[]> {
  try {
    const url = new URL('/api/leaderboard', window.location.origin);
    if (mode) url.searchParams.append('mode', mode);
    if (difficulty) url.searchParams.append('difficulty', difficulty);
    
    const response = await fetch(url.toString());
    if (!response.ok) throw new Error('Failed to fetch global leaderboard');
    return await response.json();
  } catch (error) {
    console.error('Error fetching global leaderboard:', error);
    return [];
  }
}

export async function submitGlobalScore(userId: string, username: string, score: number, mode: GameMode, difficulty: Difficulty) {
  try {
    const response = await fetch('/api/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, username, score, mode, difficulty }),
    });
    return await response.json();
  } catch (error) {
    console.error('Error submitting global score:', error);
    return { success: false };
  }
}

export function generateProblem(level: number, difficulty: Difficulty = 'MEDIUM'): { expression: string; answer: number } {
  const ops = ['+', '-', '*', '/'];
  
  // Difficulty scaling factors
  const difficultyMultiplier = difficulty === 'EASY' ? 0.7 : difficulty === 'HARD' ? 1.5 : 1;
  const effectiveLevel = level * difficultyMultiplier;

  // Add more operations based on level and difficulty
  let opCount = 2; // Default + and -
  if (difficulty === 'HARD' || effectiveLevel > 3) opCount = 3; // Add *
  if (difficulty === 'HARD' && effectiveLevel > 5 || effectiveLevel > 8) opCount = 4; // Add /
  
  const op = ops[Math.floor(Math.random() * opCount)];
  
  let a, b, answer;
  
  switch (op) {
    case '+':
      a = Math.floor(Math.random() * (10 * effectiveLevel)) + 1;
      b = Math.floor(Math.random() * (10 * effectiveLevel)) + 1;
      answer = a + b;
      break;
    case '-':
      a = Math.floor(Math.random() * (10 * effectiveLevel)) + 5;
      b = Math.floor(Math.random() * a) + 1;
      answer = a - b;
      break;
    case '*':
      a = Math.floor(Math.random() * (2 + effectiveLevel)) + 1;
      b = Math.floor(Math.random() * (5 + effectiveLevel)) + 1;
      answer = a * b;
      break;
    case '/':
    default:
      answer = Math.floor(Math.random() * (5 + effectiveLevel)) + 1;
      b = Math.floor(Math.random() * (5 + effectiveLevel)) + 1;
      a = answer * b;
      break;
  }
  
  const expression = op === '*' ? `${a} × ${b}` : op === '/' ? `${a} ÷ ${b}` : `${a} ${op} ${b}`;
  return { expression, answer };
}

export function shuffle<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}
