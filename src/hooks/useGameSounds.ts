import { useCallback } from 'react';
import { getSettings } from '../utils';

const SOUNDS = {
  CORRECT: 'https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3',
  WRONG: 'https://assets.mixkit.co/active_storage/sfx/2001/2001-preview.mp3',
  GAME_OVER: 'https://assets.mixkit.co/active_storage/sfx/2002/2002-preview.mp3',
  CLICK: 'https://assets.mixkit.co/active_storage/sfx/2003/2003-preview.mp3',
};

export function useGameSounds() {
  const playSound = useCallback((url: string) => {
    const settings = getSettings();
    if (!settings.soundEnabled) return;

    const audio = new Audio(url);
    audio.volume = settings.volume;
    audio.play().catch(e => console.warn('Audio playback failed:', e));
  }, []);

  const playCorrect = useCallback(() => playSound(SOUNDS.CORRECT), [playSound]);
  const playWrong = useCallback(() => playSound(SOUNDS.WRONG), [playSound]);
  const playGameOver = useCallback(() => playSound(SOUNDS.GAME_OVER), [playSound]);
  const playClick = useCallback(() => playSound(SOUNDS.CLICK), [playSound]);

  return { playCorrect, playWrong, playGameOver, playClick };
}
