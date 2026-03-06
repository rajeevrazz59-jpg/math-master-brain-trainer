import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Timer, Trophy, RotateCcw } from 'lucide-react';
import { generateProblem, shuffle, cn } from '../utils';
import { Difficulty } from '../types';
import { useGameSounds } from '../hooks/useGameSounds';

interface QuickQuizProps {
  onBack: () => void;
  onGameOver: (score: number) => void;
  difficulty: Difficulty;
}

export default function QuickQuiz({ onBack, onGameOver, difficulty }: QuickQuizProps) {
  const { playCorrect, playWrong, playGameOver, playClick } = useGameSounds();
  const [problem, setProblem] = useState(generateProblem(1, difficulty));
  const [options, setOptions] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [timeLeft, setTimeLeft] = useState(10);
  const [isGameOver, setIsGameOver] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const nextProblem = useCallback(() => {
    const newLevel = Math.floor(score / 5) + 1;
    setLevel(newLevel);
    const newProb = generateProblem(newLevel, difficulty);
    setProblem(newProb);
    
    // Generate options
    const opts = new Set<number>();
    opts.add(newProb.answer);
    while (opts.size < 4) {
      const offset = Math.floor(Math.random() * 10) - 5;
      const fake = newProb.answer + (offset === 0 ? 7 : offset);
      if (fake > 0) opts.add(fake);
    }
    setOptions(shuffle(Array.from(opts)));
    setTimeLeft(Math.max(3, 10 - Math.floor(score / 10)));
    setFeedback(null);
  }, [score, difficulty]);

  useEffect(() => {
    nextProblem();
  }, []);

  useEffect(() => {
    if (isGameOver || timeLeft <= 0) {
      if (timeLeft <= 0 && !isGameOver) {
        setIsGameOver(true);
        playGameOver();
        onGameOver(score);
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isGameOver, score, onGameOver, playGameOver]);

  const handleAnswer = (selected: number) => {
    if (isGameOver || feedback) return;

    if (selected === problem.answer) {
      playCorrect();
      setScore(prev => prev + 10);
      setFeedback('correct');
      setTimeout(nextProblem, 500);
    } else {
      playWrong();
      setFeedback('wrong');
      setIsGameOver(true);
      playGameOver();
      onGameOver(score);
    }
  };

  if (isGameOver) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto px-6 py-12 text-center"
      >
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
          <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Game Over!</h2>
          <p className="text-gray-500 mb-8">You scored {score} points</p>
          
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => {
                playClick();
                setScore(0);
                setLevel(1);
                setIsGameOver(false);
                setTimeLeft(10);
                nextProblem();
              }}
              className="flex items-center justify-center gap-2 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-colors"
            >
              <RotateCcw className="w-5 h-5" /> Try Again
            </button>
            <button 
              onClick={() => {
                playClick();
                onBack();
              }}
              className="flex items-center justify-center gap-2 py-4 bg-gray-100 text-gray-700 rounded-2xl font-bold hover:bg-gray-200 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" /> Menu
            </button>
          </div>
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
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-gray-100">
            <Timer className={cn("w-5 h-5", timeLeft < 4 ? "text-red-500 animate-pulse" : "text-blue-500")} />
            <span className={cn("font-bold tabular-nums", timeLeft < 4 ? "text-red-500" : "text-gray-700")}>{timeLeft}s</span>
          </div>
          <motion.div 
            key={score}
            initial={{ scale: 1.2, color: '#10b981' }}
            animate={{ scale: 1, color: '#374151' }}
            className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-gray-100"
          >
            <Trophy className="w-5 h-5 text-yellow-500" />
            <span className="font-bold text-gray-700">{score}</span>
          </motion.div>
        </div>
      </header>

      <div className="bg-white rounded-[2.5rem] p-12 shadow-xl border border-gray-100 mb-8 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gray-100">
          <motion.div 
            initial={{ width: '100%' }}
            animate={{ width: '0%' }}
            key={problem.expression}
            transition={{ duration: timeLeft, ease: 'linear' }}
            className="h-full bg-blue-500"
          />
        </div>
        
        <p className="text-gray-400 font-bold uppercase tracking-widest text-xs mb-4">Level {level}</p>
          <motion.h2 
            key={problem.expression}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="text-6xl font-black text-gray-800"
          >
            {problem.expression}
          </motion.h2>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {options.map((opt, idx) => (
          <motion.button
            key={`${problem.expression}-${opt}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleAnswer(opt)}
            className={cn(
              "py-8 rounded-3xl text-2xl font-black transition-all shadow-sm border-2",
              feedback === 'correct' && opt === problem.answer ? "bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-200" :
              feedback === 'wrong' && opt !== problem.answer ? "bg-white border-gray-100 text-gray-800" :
              "bg-white border-gray-100 text-gray-800 hover:border-blue-200 hover:shadow-md"
            )}
          >
            {opt}
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
