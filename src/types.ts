export type GameMode = 'MENU' | 'QUICK_QUIZ' | 'MATCH_PAIRS' | 'EQUATION_FILL' | 'MEMORY_MATCH' | 'LEADERBOARD' | 'DAILY_CHALLENGE';
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface DailyStatus {
  date: string; // YYYY-MM-DD
  completed: boolean;
  streak: number;
  lastCompletedDate?: string;
}

export const GAME_MODES: { id: GameMode; name: string }[] = [
  { id: 'QUICK_QUIZ', name: 'Quick Quiz' },
  { id: 'MATCH_PAIRS', name: 'Match Pairs' },
  { id: 'EQUATION_FILL', name: 'Equation Fill' },
  { id: 'MEMORY_MATCH', name: 'Memory Match' },
];

export interface ScoreEntry {
  id: string;
  score: number;
  mode: GameMode;
  difficulty: Difficulty;
  date: string;
}

export interface LeaderboardData {
  [key: string]: ScoreEntry[]; // Key could be mode-difficulty
}

export interface MathProblem {
  id: string;
  expression: string;
  answer: number;
  options?: number[];
}

export interface GameState {
  score: number;
  level: number;
  timeLeft: number;
  isGameOver: boolean;
}

export interface GlobalScoreEntry {
  userId: string;
  username: string;
  score: number;
  mode: GameMode;
  difficulty: Difficulty;
  date: string;
}

export interface GameSettings {
  userId: string;
  volume: number;
  animationIntensity: 'LOW' | 'MEDIUM' | 'HIGH';
  soundEnabled: boolean;
  username: string;
}
