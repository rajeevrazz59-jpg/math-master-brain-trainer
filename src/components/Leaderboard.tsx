import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, Trophy, Medal, Calendar, Globe, User, Loader2 } from 'lucide-react';
import { GameMode, Difficulty, GAME_MODES, GlobalScoreEntry } from '../types';
import { getLeaderboard, getGlobalLeaderboard, getSettings, cn } from '../utils';

interface LeaderboardProps {
  onBack: () => void;
}

const DIFFICULTIES: Difficulty[] = ['EASY', 'MEDIUM', 'HARD'];

export default function Leaderboard({ onBack }: LeaderboardProps) {
  const settings = getSettings();
  const [selectedMode, setSelectedMode] = useState<GameMode>('QUICK_QUIZ');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('MEDIUM');
  const [view, setView] = useState<'LOCAL' | 'GLOBAL'>('GLOBAL');
  const [globalScores, setGlobalScores] = useState<GlobalScoreEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const localScores = getLeaderboard()
    .filter(s => s.mode === selectedMode && s.difficulty === selectedDifficulty)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  useEffect(() => {
    if (view === 'GLOBAL') {
      fetchGlobalScores();
    }
  }, [view, selectedMode, selectedDifficulty]);

  const fetchGlobalScores = async () => {
    setIsLoading(true);
    const scores = await getGlobalLeaderboard(selectedMode, selectedDifficulty);
    setGlobalScores(scores);
    setIsLoading(false);
  };

  const currentScores = view === 'LOCAL' ? localScores : globalScores;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="max-w-md mx-auto px-6 py-8"
    >
      <header className="flex items-center justify-between mb-8">
        <button onClick={onBack} className="p-2 hover:bg-white rounded-xl transition-colors">
          <ChevronLeft className="w-6 h-6 text-gray-600" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Leaderboard</h1>
        <div className="w-10" />
      </header>

      <div className="space-y-6">
        {/* View Toggle */}
        <div className="flex bg-gray-100 p-1 rounded-2xl">
          <button
            onClick={() => setView('GLOBAL')}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all",
              view === 'GLOBAL' ? "bg-white text-blue-600 shadow-sm" : "text-gray-400 hover:text-gray-600"
            )}
          >
            <Globe className="w-4 h-4" /> Global
          </button>
          <button
            onClick={() => setView('LOCAL')}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all",
              view === 'LOCAL' ? "bg-white text-blue-600 shadow-sm" : "text-gray-400 hover:text-gray-600"
            )}
          >
            <User className="w-4 h-4" /> Local
          </button>
        </div>

        {/* Mode Selector */}
        <div className="flex overflow-x-auto pb-2 gap-2 no-scrollbar">
          {GAME_MODES.map(mode => (
            <button
              key={mode.id}
              onClick={() => setSelectedMode(mode.id)}
              className={cn(
                "whitespace-nowrap px-4 py-2 rounded-xl text-sm font-bold transition-all",
                selectedMode === mode.id ? "bg-blue-600 text-white shadow-md" : "bg-white text-gray-400 hover:text-gray-600"
              )}
            >
              {mode.name}
            </button>
          ))}
        </div>

        {/* Difficulty Selector */}
        <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-gray-100">
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              onClick={() => setSelectedDifficulty(d)}
              className={cn(
                "flex-1 py-2 rounded-xl text-xs font-bold transition-all",
                selectedDifficulty === d ? "bg-blue-600 text-white shadow-md" : "text-gray-400 hover:text-gray-600"
              )}
            >
              {d}
            </button>
          ))}
        </div>

        {/* Scores List */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden min-h-[300px]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-4" />
              <p className="text-gray-400 font-medium">Loading global scores...</p>
            </div>
          ) : currentScores.length > 0 ? (
            <div className="divide-y divide-gray-50">
              {currentScores.map((entry, idx) => (
                <motion.div 
                  key={view === 'LOCAL' ? (entry as any).id : `${entry.username}-${idx}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={cn(
                    "flex items-center justify-between p-4 transition-colors",
                    view === 'GLOBAL' && (entry as GlobalScoreEntry).userId === settings.userId ? "bg-blue-50/50" : ""
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm",
                      idx === 0 ? "bg-yellow-100 text-yellow-600" :
                      idx === 1 ? "bg-gray-100 text-gray-600" :
                      idx === 2 ? "bg-orange-100 text-orange-600" :
                      view === 'GLOBAL' && (entry as GlobalScoreEntry).userId === settings.userId ? "bg-blue-600 text-white" : "text-gray-400"
                    )}>
                      {idx === 0 ? <Medal className="w-4 h-4" /> : idx + 1}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-gray-800">{entry.score} pts</p>
                        {view === 'GLOBAL' && (
                          <span className={cn(
                            "text-xs font-bold px-2 py-0.5 rounded-full",
                            (entry as GlobalScoreEntry).userId === settings.userId 
                              ? "bg-blue-600 text-white" 
                              : "bg-blue-50 text-blue-500"
                          )}>
                            {(entry as GlobalScoreEntry).username}
                            {(entry as GlobalScoreEntry).userId === settings.userId && " (You)"}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-gray-400 font-medium">
                        <Calendar className="w-3 h-3" />
                        {new Date(entry.date).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  {idx === 0 && <Trophy className="w-5 h-5 text-yellow-500" />}
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-8 h-8 text-gray-200" />
              </div>
              <p className="text-gray-400 font-medium">No scores yet</p>
              <p className="text-xs text-gray-300 mt-1">Be the first to set a record!</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
