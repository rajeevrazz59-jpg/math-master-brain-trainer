import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Trophy, RotateCcw, Check } from 'lucide-react';
import { generateProblem, shuffle, cn } from '../utils';
import { Difficulty } from '../types';
import { useGameSounds } from '../hooks/useGameSounds';

interface EquationFillProps {
  onBack: () => void;
  onGameOver: (score: number) => void;
  difficulty: Difficulty;
}

interface Equation {
  id: string;
  a: number | null;
  b: number | null;
  op: string;
  result: number;
  isCorrect: boolean;
}

export default function EquationFill({ onBack, onGameOver, difficulty }: EquationFillProps) {
  const { playCorrect, playWrong, playGameOver, playClick } = useGameSounds();
  const [equations, setEquations] = useState<Equation[]>([]);
  const [numberPool, setNumberPool] = useState<number[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<{ eqIdx: number; slot: 'a' | 'b' } | null>(null);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [isGameOver, setIsGameOver] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);

  const generateLevel = useCallback(() => {
    const newLevel = Math.floor(score / 100) + 1;
    setLevel(newLevel);
    
    const count = 4;
    const newEqs: Equation[] = [];
    const pool: number[] = [];
    
    for (let i = 0; i < count; i++) {
      const prob = generateProblem(newLevel, difficulty);
      const parts = prob.expression.split(' ');
      const a = parseInt(parts[0]);
      const op = parts[1];
      const b = parseInt(parts[2]);
      
      newEqs.push({
        id: `eq-${i}-${Date.now()}`,
        a: null,
        b: null,
        op,
        result: prob.answer,
        isCorrect: false
      });
      pool.push(a, b);
    }
    
    setEquations(newEqs);
    setNumberPool(shuffle(pool));
    setSelectedSlot(null);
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

  const handleNumberSelect = (num: number, poolIdx: number) => {
    if (!selectedSlot) return;

    const { eqIdx, slot } = selectedSlot;
    const newEqs = [...equations];
    const currentVal = newEqs[eqIdx][slot];

    // If there was a value, return it to the pool
    const newPool = [...numberPool];
    newPool.splice(poolIdx, 1);
    if (currentVal !== null) {
      newPool.push(currentVal);
    }

    newEqs[eqIdx][slot] = num;
    
    // Check if correct
    const eq = newEqs[eqIdx];
    if (eq.a !== null && eq.b !== null) {
      let calc = 0;
      if (eq.op === '+') calc = eq.a + eq.b;
      else if (eq.op === '-') calc = eq.a - eq.b;
      else if (eq.op === '×') calc = eq.a * eq.b;
      else if (eq.op === '÷') calc = eq.a / eq.b;
      
      if (calc === eq.result) {
        eq.isCorrect = true;
        playCorrect();
        setScore(prev => prev + 20);
      } else {
        playWrong();
      }
    } else {
      playClick();
    }

    setEquations(newEqs);
    setNumberPool(shuffle(newPool));
    setSelectedSlot(null);

    // Check if all correct
    if (newEqs.every(e => e.isCorrect)) {
      setTimeout(() => {
        generateLevel();
        setTimeLeft(prev => prev + 15);
      }, 800);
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
                setTimeLeft(60);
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

      <div className="space-y-6 mb-12">
        {equations.map((eq, idx) => (
          <div key={eq.id} className="flex items-center justify-center gap-4">
            <motion.button
              disabled={eq.isCorrect}
              onClick={() => setSelectedSlot({ eqIdx: idx, slot: 'a' })}
              whileHover={!eq.isCorrect ? { scale: 1.05 } : {}}
              whileTap={!eq.isCorrect ? { scale: 0.95 } : {}}
              className={cn(
                "w-16 h-16 rounded-2xl border-2 flex items-center justify-center text-2xl font-black transition-all",
                eq.isCorrect ? "bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-100" :
                selectedSlot?.eqIdx === idx && selectedSlot?.slot === 'a' ? "bg-blue-50 border-blue-500 text-blue-600 shadow-md ring-2 ring-blue-100" :
                "bg-white border-gray-200 text-gray-700 hover:border-blue-200"
              )}
            >
              <AnimatePresence mode="wait">
                <motion.span
                  key={eq.a ?? 'empty'}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                >
                  {eq.a ?? ''}
                </motion.span>
              </AnimatePresence>
            </motion.button>
            <span className="text-2xl font-bold text-gray-400">{eq.op}</span>
            <motion.button
              disabled={eq.isCorrect}
              onClick={() => setSelectedSlot({ eqIdx: idx, slot: 'b' })}
              whileHover={!eq.isCorrect ? { scale: 1.05 } : {}}
              whileTap={!eq.isCorrect ? { scale: 0.95 } : {}}
              className={cn(
                "w-16 h-16 rounded-2xl border-2 flex items-center justify-center text-2xl font-black transition-all",
                eq.isCorrect ? "bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-100" :
                selectedSlot?.eqIdx === idx && selectedSlot?.slot === 'b' ? "bg-blue-50 border-blue-500 text-blue-600 shadow-md ring-2 ring-blue-100" :
                "bg-white border-gray-200 text-gray-700 hover:border-blue-200"
              )}
            >
              <AnimatePresence mode="wait">
                <motion.span
                  key={eq.b ?? 'empty'}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                >
                  {eq.b ?? ''}
                </motion.span>
              </AnimatePresence>
            </motion.button>
            <span className="text-2xl font-bold text-gray-400">=</span>
            <span className="text-3xl font-black text-gray-800 w-12 text-center">{eq.result}</span>
            {eq.isCorrect && (
              <motion.div
                initial={{ scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 15 }}
              >
                <Check className="w-6 h-6 text-emerald-500" />
              </motion.div>
            )}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-4 text-center">Numbers Pool</p>
        <div className="grid grid-cols-4 gap-3">
          {numberPool.map((num, idx) => (
            <motion.button
              key={`${num}-${idx}`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleNumberSelect(num, idx)}
              className={cn(
                "h-14 rounded-xl flex items-center justify-center text-xl font-bold transition-all",
                selectedSlot ? "bg-blue-600 text-white shadow-lg" : "bg-gray-100 text-gray-600"
              )}
            >
              {num}
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
