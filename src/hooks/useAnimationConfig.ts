import { useMemo } from 'react';
import { getSettings } from '../utils';

export function useAnimationConfig() {
  const settings = getSettings();
  
  const config = useMemo(() => {
    switch (settings.animationIntensity) {
      case 'LOW':
        return {
          transition: { duration: 0.1, ease: 'linear' },
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          exit: { opacity: 0 },
          whileHover: { scale: 1.01 },
          whileTap: { scale: 0.99 }
        };
      case 'HIGH':
        return {
          transition: { type: 'spring', stiffness: 400, damping: 15 },
          initial: { opacity: 0, scale: 0.8, y: 20 },
          animate: { opacity: 1, scale: 1, y: 0 },
          exit: { opacity: 0, scale: 0.8, y: 20 },
          whileHover: { scale: 1.05, y: -5 },
          whileTap: { scale: 0.95 }
        };
      case 'MEDIUM':
      default:
        return {
          transition: { type: 'spring', stiffness: 300, damping: 25 },
          initial: { opacity: 0, scale: 0.95, y: 10 },
          animate: { opacity: 1, scale: 1, y: 0 },
          exit: { opacity: 0, scale: 0.95, y: 10 },
          whileHover: { scale: 1.02, y: -2 },
          whileTap: { scale: 0.98 }
        };
    }
  }, [settings.animationIntensity]);

  return config;
}
