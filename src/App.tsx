import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calculator, 
  Brain, 
  Grid3X3, 
  Layers, 
  Trophy, 
  Timer,
  Settings,
  Star,
  CheckCircle2,
  Flame,
  Globe,
  ChevronRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { GameMode, Difficulty, GAME_MODES } from './types';
import { cn } from './utils';
import { useGameSounds } from './hooks/useGameSounds';

// Game Components
import QuickQuiz from './components/QuickQuiz';
import MatchPairs from './components/MatchPairs';
import EquationFill from './components/EquationFill';
import MemoryMatch from './components/MemoryMatch';
import Leaderboard from './components/Leaderboard';
import DailyChallenge from './components/DailyChallenge';
import SettingsModal from './components/SettingsModal';
import AdBanner from './components/AdBanner';
import { useInterstitialAd } from './hooks/useInterstitialAd';
import { saveScore, getTopScores, getDailyStatus, getSettings, submitGlobalScore, getGlobalLeaderboard } from './utils';
import { GameSettings, GlobalScoreEntry } from './types';

export default function App() {
  const { playClick } = useGameSounds();
  const { showAd, isShowing: isShowingAd } = useInterstitialAd();
  const [mode, setMode] = useState<GameMode>('MENU');
  const [difficulty, setDifficulty] = useState<Difficulty>('MEDIUM');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<GameSettings>(getSettings());

  useEffect(() => {
    console.log('Math Master App Mounted');
  }, []);
  
  const getBestScore = (m: GameMode, d: Difficulty) => {
    const top = getTopScores(m, d, 1);
    return top.length > 0 ? top[0].score : 0;
  };

  const handleGameOver = async (score: number, gameMode: GameMode) => {
    saveScore(score, gameMode, difficulty);
    
    if (score > 0) {
      await submitGlobalScore(settings.userId, settings.username, score, gameMode, difficulty);
    }
    
    const bestBefore = getBestScore(gameMode, difficulty);
    if (score > bestBefore) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
    }

    setTimeout(() => {
      showAd(() => {
        console.log('Ad finished');
      });
    }, 1000);
  };

  const renderGame = () => {
    switch (mode) {
      case 'QUICK_QUIZ':
        return <QuickQuiz onBack={() => setMode('MENU')} onGameOver={(s) => handleGameOver(s, 'QUICK_QUIZ')} difficulty={difficulty} />;
      case 'MATCH_PAIRS':
        return <MatchPairs onBack={() => setMode('MENU')} onGameOver={(s) => handleGameOver(s, 'MATCH_PAIRS')} difficulty={difficulty} />;
      case 'EQUATION_FILL':
        return <EquationFill onBack={() => setMode('MENU')} onGameOver={(s) => handleGameOver(s, 'EQUATION_FILL')} difficulty={difficulty} />;
      case 'MEMORY_MATCH':
        return <MemoryMatch onBack={() => setMode('MENU')} onGameOver={(s) => handleGameOver(s, 'MEMORY_MATCH')} difficulty={difficulty} />;
      case 'LEADERBOARD':
        return <Leaderboard onBack={() => setMode('MENU')} />;
      case 'DAILY_CHALLENGE':
        return <DailyChallenge onBack={() => setMode('MENU')} />;
      default:
        return (
          <MainMenu 
            onSelectMode={(m) => { playClick(); setMode(m); }} 
            getBestScore={getBestScore}
            difficulty={difficulty} 
            setDifficulty={(d) => { playClick(); setDifficulty(d); }} 
            onOpenSettings={() => { playClick(); setIsSettingsOpen(true); }}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#2D3748] font-sans selection:bg-blue-100 relative">
      <AnimatePresence mode="wait">
        {renderGame()}
      </AnimatePresence>

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        settings={settings}
        onSettingsChange={setSettings}
      />

      <AnimatePresence>
        {isShowingAd && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 flex flex-col items-center justify-center text-white p-8 text-center"
          >
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-6" />
            <h2 className="text-2xl font-black mb-2">Loading Ad...</h2>
            <p className="text-gray-400 text-sm">This helps keep Math Master free for everyone!</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { useAnimationConfig } from './hooks/useAnimationConfig';

function MainMenu({ 
  onSelectMode, 
  getBestScore, 
  difficulty, 
  setDifficulty,
  onOpenSettings
}: { 
  onSelectMode: (mode: GameMode) => void, 
  getBestScore: (m: GameMode, d: Difficulty) => number,
  difficulty: Difficulty,
  setDifficulty: (d: Difficulty) => void,
  onOpenSettings: () => void
}) {
  const anim = useAnimationConfig();
  const menuItems = [
    { id: 'QUICK_QUIZ', name: 'Quick Quiz', icon: Timer, color: 'bg-blue-500', desc: 'Solve fast!' },
    { id: 'MATCH_PAIRS', name: 'Match Pairs', icon: Layers, color: 'bg-emerald-500', desc: 'Connect results' },
    { id: 'EQUATION_FILL', name: 'Equation Fill', icon: Calculator, color: 'bg-orange-500', desc: 'Fill the blanks' },
    { id: 'MEMORY_MATCH', name: 'Memory Match', icon: Grid3X3, color: 'bg-purple-500', desc: 'Train memory' },
  ];

  const dailyStatus = getDailyStatus();
  const [globalTop, setGlobalTop] = useState<GlobalScoreEntry[]>([]);

  useEffect(() => {
    const fetchGlobal = async () => {
      const scores = await getGlobalLeaderboard(undefined, difficulty);
      setGlobalTop(scores.slice(0, 3));
    };
    fetchGlobal();
  }, [difficulty]);

  return (
    <motion.div 
      {...anim}
      className="max-w-md mx-auto px-6 py-8"
    >
      <header className="flex items-center justify-between mb-8">
        <button 
          onClick={() => onSelectMode('LEADERBOARD')}
          className="p-3 bg-white rounded-2xl shadow-sm border border-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Trophy className="w-5 h-5" />
        </button>
        <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-emerald-200">
          <Star className="w-6 h-6 fill-current" />
        </div>
        <button 
          onClick={onOpenSettings}
          className="p-3 bg-white rounded-2xl shadow-sm border border-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Settings className="w-5 h-5" />
        </button>
      </header>

      <div className="text-center mb-8">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', damping: 12 }}
          className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-3xl shadow-xl mb-6"
        >
          <Brain className="w-10 h-10 text-blue-600" />
        </motion.div>
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 mb-2">Math Master</h1>
        <p className="text-gray-500 font-medium">Train your brain every day</p>
      </div>

      {!dailyStatus.completed && (
        <motion.button
          {...anim}
          onClick={() => onSelectMode('DAILY_CHALLENGE')}
          className="w-full p-6 rounded-[32px] mb-8 flex items-center justify-between border-2 bg-orange-50 border-orange-100 text-orange-700 shadow-lg shadow-orange-100 transition-all"
        >
          <div className="flex items-center gap-4 text-left">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-md bg-orange-500 text-white">
              <Flame className="w-6 h-6 fill-current" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest opacity-60">Daily Challenge</p>
              <h3 className="text-lg font-black">Start Daily Quest</h3>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-black text-xl">{dailyStatus.streak}</span>
            <Flame className="w-5 h-5 text-orange-500 fill-current" />
          </div>
        </motion.button>
      )}

      <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-gray-100 mb-8">
        {(['EASY', 'MEDIUM', 'HARD'] as Difficulty[]).map((d) => (
          <button
            key={d}
            onClick={() => setDifficulty(d)}
            className={cn(
              "flex-1 py-2 rounded-xl text-xs font-bold transition-all",
              difficulty === d ? "bg-blue-600 text-white shadow-md" : "text-gray-400 hover:text-gray-600"
            )}
          >
            {d}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-12">
        {menuItems.map((item, idx) => (
          <motion.button
            key={item.id}
            {...anim}
            transition={{ ...anim.transition, delay: idx * 0.05 }}
            onClick={() => onSelectMode(item.id as GameMode)}
            className="flex flex-col items-center p-6 bg-white rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-all text-left"
          >
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-4 text-white shadow-lg", item.color)}>
              <item.icon className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-gray-800 mb-1">{item.name}</h3>
            <div className="flex items-center justify-between w-full">
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Best</p>
              <p className="text-xs font-black text-blue-600">{getBestScore(item.id as GameMode, difficulty)}</p>
            </div>
          </motion.button>
        ))}
      </div>

      <div className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-100 mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="font-black text-gray-800">Global Rankings</h3>
          </div>
          <button 
            onClick={() => onSelectMode('LEADERBOARD')}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-1"
          >
            View All <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        <div className="space-y-3">
          {globalTop.length > 0 ? (
            globalTop.map((player, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black",
                    idx === 0 ? "bg-yellow-400 text-white" :
                    idx === 1 ? "bg-gray-300 text-white" :
                    "bg-orange-300 text-white"
                  )}>
                    {idx + 1}
                  </div>
                  <span className="font-bold text-gray-700 text-sm truncate max-w-[100px]">
                    {player.username}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-black text-gray-900">{player.score}</span>
                  <span className="text-[10px] font-bold text-gray-400 uppercase">{player.mode.split('_')[0]}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="py-2 text-center">
              <p className="text-xs text-gray-400 font-medium italic">No global records yet...</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 mb-4">
        <AdBanner slot={import.meta.env.VITE_BANNER_AD_SLOT} />
      </div>
    </motion.div>
  );
}
