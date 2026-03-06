import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Star, Flame, CheckCircle2, Trophy, ArrowRight } from 'lucide-react';
import { generateDailyProblem, getTodayDateString, getDailyStatus, completeDailyChallenge, cn } from '../utils';
import { useGameSounds } from '../hooks/useGameSounds';
import confetti from 'canvas-confetti';

interface DailyChallengeProps {
  onBack: () => void;
}

const TOTAL_PROBLEMS = 5;

export default function DailyChallenge({ onBack }: DailyChallengeProps) {
  const { playCorrect, playWrong, playGameOver, playClick } = useGameSounds();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [problem, setProblem] = useState(generateDailyProblem(0, getTodayDateString()));
  const [options, setOptions] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [isCompleted, setIsCompleted] = useState(getDailyStatus().completed);
  const [streak, setStreak] = useState(getDailyStatus().streak);

  const generateOptions = useCallback((ans: number) => {
    const opts = new Set<number>();
    opts.add(ans);
    while (opts.size < 4) {
      const offset = Math.floor(Math.random() * 10) - 5;
      const fake = ans + (offset === 0 ? 7 : offset);
      if (fake > 0) opts.add(fake);
    }
    return Array.from(opts).sort(() => Math.random() - 0.5);
  }, []);

  useEffect(() => {
    if (!isCompleted) {
      const prob = generateDailyProblem(currentIndex, getTodayDateString());
      setProblem(prob);
      setOptions(generateOptions(prob.answer));
      setFeedback(null);
    }
  }, [currentIndex, isCompleted, generateOptions]);

  const handleAnswer = (selected: number) => {
    if (feedback || isCompleted) return;

    if (selected === problem.answer) {
      playCorrect();
      setFeedback('correct');
      
      setTimeout(() => {
        if (currentIndex === TOTAL_PROBLEMS - 1) {
          // Challenge Completed!
          completeDailyChallenge();
          setIsCompleted(true);
          setStreak(prev => prev + 1);
          playGameOver();
          confetti({
            particleCount: 200,
            spread: 90,
            origin: { y: 0.6 }
          });
        } else {
          setCurrentIndex(prev => prev + 1);
        }
      }, 600);
    } else {
      playWrong();
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 600);
    }
  };

  if (isCompleted) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto px-6 py-12 text-center"
      >
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
          <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Trophy className="w-10 h-10 text-yellow-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Challenge Complete!</h2>
          <p className="text-gray-500 mb-8">You've mastered today's puzzles.</p>
          
          <div className="bg-orange-50 rounded-2xl p-6 mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600">
                <Flame className="w-6 h-6 fill-current" />
              </div>
              <div className="text-left">
                <p className="text-xs text-orange-600 font-bold uppercase tracking-wider">Daily Streak</p>
                <p className="text-xl font-black text-orange-700">{streak} Days</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-orange-600 font-bold uppercase tracking-wider">Reward</p>
              <p className="text-sm font-bold text-orange-700">Daily Badge 🎖️</p>
            </div>
          </div>

          <button 
            onClick={() => { playClick(); onBack(); }}
            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
          >
            Back to Menu
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-md mx-auto px-6 py-8"
    >
      <header className="flex items-center justify-between mb-8">
        <button onClick={() => { playClick(); onBack(); }} className="p-2 hover:bg-white rounded-xl transition-colors">
          <ChevronLeft className="w-6 h-6 text-gray-600" />
        </button>
        <div className="flex items-center gap-2 bg-orange-50 px-4 py-2 rounded-2xl border border-orange-100">
          <Flame className="w-4 h-4 text-orange-500 fill-current" />
          <span className="font-bold text-orange-700 text-sm">{streak} Day Streak</span>
        </div>
      </header>

      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Daily Challenge</h2>
          <span className="text-sm font-bold text-blue-600">{currentIndex + 1} / {TOTAL_PROBLEMS}</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${((currentIndex + 1) / TOTAL_PROBLEMS) * 100}%` }}
            className="h-full bg-blue-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-[40px] p-12 shadow-xl border border-gray-100 text-center mb-8 relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="relative z-10"
          >
            <p className="text-5xl font-black tracking-tight text-gray-900 mb-4 tabular-nums">
              {problem.expression}
            </p>
            <p className="text-gray-400 font-medium">Solve to progress</p>
          </motion.div>
        </AnimatePresence>

        {/* Feedback Overlay */}
        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={cn(
                "absolute inset-0 flex items-center justify-center z-20",
                feedback === 'correct' ? "bg-emerald-500/10" : "bg-red-500/10"
              )}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
              >
                {feedback === 'correct' ? (
                  <CheckCircle2 className="w-20 h-20 text-emerald-500" />
                ) : (
                  <div className="text-red-500 text-6xl font-black">×</div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {options.map((opt, idx) => (
          <motion.button
            key={`${currentIndex}-${idx}`}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleAnswer(opt)}
            className="py-6 bg-white rounded-3xl text-2xl font-black text-gray-800 shadow-sm border border-gray-100 hover:border-blue-200 hover:shadow-md transition-all tabular-nums"
          >
            {opt}
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
