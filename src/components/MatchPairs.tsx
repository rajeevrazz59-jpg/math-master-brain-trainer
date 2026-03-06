import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Trophy, RotateCcw } from 'lucide-react';
import { generateProblem, shuffle, cn } from '../utils';
import { Difficulty } from '../types';
import { useGameSounds } from '../hooks/useGameSounds';

interface MatchPairsProps {
  onBack: () => void;
  onGameOver: (score: number) => void;
  difficulty: Difficulty;
}

interface Pair {
  id: string;
  expression: string;
  answer: number;
  isMatched: boolean;
}

export default function MatchPairs({ onBack, onGameOver, difficulty }: MatchPairsProps) {
  const { playCorrect, playWrong, playGameOver, playClick } = useGameSounds();
  const [pairs, setPairs] = useState<Pair[]>([]);
  const [leftItems, setLeftItems] = useState<{ id: string; text: string }[]>([]);
  const [rightItems, setRightItems] = useState<{ id: string; value: number }[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [isGameOver, setIsGameOver] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);

  const generateLevel = useCallback(() => {
    const newLevel = Math.floor(score / 50) + 1;
    setLevel(newLevel);
    
    const count = 5;
    const newPairs: Pair[] = [];
    for (let i = 0; i < count; i++) {
      const prob = generateProblem(newLevel, difficulty);
      newPairs.push({
        id: `pair-${i}-${Date.now()}`,
        expression: prob.expression,
        answer: prob.answer,
        isMatched: false
      });
    }
    
    setPairs(newPairs);
    setLeftItems(shuffle(newPairs.map(p => ({ id: p.id, text: p.expression }))));
    setRightItems(shuffle(newPairs.map(p => ({ id: p.id, value: p.answer }))));
    setSelectedLeft(null);
    setSelectedRight(null);
  }, [score, difficulty]);

  useEffect(() => {
    generateLevel();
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

  useEffect(() => {
    if (selectedLeft && selectedRight) {
      if (selectedLeft === selectedRight) {
        // Match!
        playCorrect();
        setPairs(prev => prev.map(p => p.id === selectedLeft ? { ...p, isMatched: true } : p));
        setScore(prev => prev + 10);
        setSelectedLeft(null);
        setSelectedRight(null);
      } else {
        // Wrong match
        playWrong();
        setTimeout(() => {
          setSelectedLeft(null);
          setSelectedRight(null);
        }, 500);
      }
    }
  }, [selectedLeft, selectedRight, playCorrect, playWrong]);

  useEffect(() => {
    if (pairs.length > 0 && pairs.every(p => p.isMatched)) {
      setTimeout(() => {
        generateLevel();
        setTimeLeft(prev => prev + 10); // Bonus time
      }, 500);
    }
  }, [pairs, generateLevel]);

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
                setTimeLeft(30);
                generateLevel();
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
            <span className={cn("font-bold tabular-nums", timeLeft < 10 ? "text-red-500" : "text-gray-700")}>{timeLeft}s</span>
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

      <div className="grid grid-cols-2 gap-8 relative">
        {/* Left Column: Expressions */}
        <div className="space-y-4">
          {leftItems.map((item) => {
            const isMatched = pairs.find(p => p.id === item.id)?.isMatched;
            return (
              <motion.button
                key={item.id}
                disabled={isMatched}
                onClick={() => setSelectedLeft(item.id)}
                whileHover={!isMatched ? { scale: 1.02, x: 4 } : {}}
                whileTap={!isMatched ? { scale: 0.98 } : {}}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                  "w-full py-6 px-4 rounded-2xl text-xl font-bold transition-all border-2",
                  isMatched ? "bg-emerald-50 border-emerald-100 text-emerald-300 scale-95 opacity-50" :
                  selectedLeft === item.id ? "bg-blue-50 border-blue-500 text-blue-600 shadow-md ring-2 ring-blue-100" :
                  "bg-white border-gray-100 text-gray-700 hover:border-blue-200 hover:shadow-sm"
                )}
              >
                {item.text}
              </motion.button>
            );
          })}
        </div>

        {/* Right Column: Answers */}
        <div className="space-y-4">
          {rightItems.map((item) => {
            const isMatched = pairs.find(p => p.id === item.id)?.isMatched;
            return (
              <motion.button
                key={item.id}
                disabled={isMatched}
                onClick={() => setSelectedRight(item.id)}
                whileHover={!isMatched ? { scale: 1.02, x: -4 } : {}}
                whileTap={!isMatched ? { scale: 0.98 } : {}}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                  "w-full py-6 px-4 rounded-2xl text-xl font-bold transition-all border-2",
                  isMatched ? "bg-emerald-50 border-emerald-100 text-emerald-300 scale-95 opacity-50" :
                  selectedRight === item.id ? "bg-blue-50 border-blue-500 text-blue-600 shadow-md ring-2 ring-blue-100" :
                  "bg-white border-gray-100 text-gray-700 hover:border-blue-200 hover:shadow-sm"
                )}
              >
                {item.value}
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="mt-12 text-center">
        <p className="text-gray-400 text-sm font-medium">Match the expressions with their results</p>
      </div>
    </motion.div>
  );
}
