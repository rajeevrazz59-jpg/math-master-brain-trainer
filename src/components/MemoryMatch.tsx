import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Trophy, RotateCcw, HelpCircle } from 'lucide-react';
import { generateProblem, shuffle, cn } from '../utils';
import { Difficulty } from '../types';
import { useGameSounds } from '../hooks/useGameSounds';

interface MemoryMatchProps {
  onBack: () => void;
  onGameOver: (score: number) => void;
  difficulty: Difficulty;
}

interface Card {
  id: string;
  content: string | number;
  pairId: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export default function MemoryMatch({ onBack, onGameOver, difficulty }: MemoryMatchProps) {
  const { playCorrect, playWrong, playGameOver, playClick } = useGameSounds();
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);

  const generateLevel = useCallback(() => {
    const pairCount = 6; // 12 cards total for a 3x4 grid
    const newCards: Card[] = [];
    
    for (let i = 0; i < pairCount; i++) {
      const prob = generateProblem(2, difficulty);
      const pairId = `pair-${i}-${Date.now()}`;
      
      newCards.push({
        id: `${pairId}-expr`,
        content: prob.expression,
        pairId,
        isFlipped: false,
        isMatched: false
      });
      
      newCards.push({
        id: `${pairId}-ans`,
        content: prob.answer,
        pairId,
        isFlipped: false,
        isMatched: false
      });
    }
    
    setCards(shuffle(newCards));
    setFlippedIndices([]);
    setMoves(0);
  }, [difficulty]);

  useEffect(() => {
    generateLevel();
  }, []);

  const handleCardClick = (index: number) => {
    if (cards[index].isFlipped || cards[index].isMatched || flippedIndices.length === 2) return;

    playClick();
    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);
    
    const newCards = [...cards];
    newCards[index].isFlipped = true;
    setCards(newCards);

    if (newFlipped.length === 2) {
      setMoves(prev => prev + 1);
      const [firstIdx, secondIdx] = newFlipped;
      
      if (cards[firstIdx].pairId === cards[secondIdx].pairId) {
        // Match!
        playCorrect();
        setTimeout(() => {
          const matchedCards = [...cards];
          matchedCards[firstIdx].isMatched = true;
          matchedCards[secondIdx].isMatched = true;
          setCards(matchedCards);
          setFlippedIndices([]);
          setScore(prev => prev + 50);

          if (matchedCards.every(c => c.isMatched)) {
            setTimeout(() => {
              generateLevel();
            }, 1000);
          }
        }, 500);
      } else {
        // No match
        playWrong();
        setTimeout(() => {
          const resetCards = [...cards];
          resetCards[firstIdx].isFlipped = false;
          resetCards[secondIdx].isFlipped = false;
          setCards(resetCards);
          setFlippedIndices([]);
        }, 1000);
      }
    }
  };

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
            <span className="text-xs text-gray-400 font-bold uppercase">Moves</span>
            <span className="font-bold text-gray-700">{moves}</span>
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

      <div className="grid grid-cols-3 gap-3">
        {cards.map((card, idx) => (
          <motion.div
            key={card.id}
            layout
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: idx * 0.05 }}
            className="aspect-[3/4] perspective-1000"
          >
            <motion.button
              onClick={() => handleCardClick(idx)}
              animate={{ 
                rotateY: card.isFlipped || card.isMatched ? 180 : 0,
                scale: card.isMatched ? 0.95 : 1
              }}
              whileHover={!card.isFlipped && !card.isMatched ? { scale: 1.05 } : {}}
              whileTap={!card.isFlipped && !card.isMatched ? { scale: 0.95 } : {}}
              transition={{ duration: 0.4, type: 'spring', stiffness: 260, damping: 20 }}
              className="w-full h-full relative preserve-3d cursor-pointer"
            >
              {/* Front (Hidden) */}
              <div className="absolute inset-0 backface-hidden bg-white rounded-2xl border-2 border-gray-100 shadow-sm flex items-center justify-center">
                <HelpCircle className="w-8 h-8 text-gray-200" />
              </div>
              
              {/* Back (Visible) */}
              <div className={cn(
                "absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border-2 flex items-center justify-center p-2 text-center font-bold",
                card.isMatched ? "bg-emerald-500 border-emerald-500 text-white" : "bg-blue-50 border-blue-500 text-blue-600"
              )}>
                <span className={cn(typeof card.content === 'string' ? "text-lg" : "text-2xl")}>
                  {card.content}
                </span>
              </div>
            </motion.button>
          </motion.div>
        ))}
      </div>

      <div className="mt-12 text-center">
        <p className="text-gray-400 text-sm font-medium">Match the expressions with their answers</p>
      </div>
    </motion.div>
  );
}
