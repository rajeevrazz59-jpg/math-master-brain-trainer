import { useState, useCallback } from 'react';

export function useInterstitialAd() {
  const [isShowing, setIsShowing] = useState(false);

  const showAd = useCallback((onComplete: () => void) => {
    const adClientId = import.meta.env.VITE_AD_CLIENT_ID;
    
    // If no real ID, just skip or show a quick overlay
    if (!adClientId || adClientId.includes('XXXX')) {
      console.log('Interstitial Ad Placeholder triggered');
      onComplete();
      return;
    }

    setIsShowing(true);
    
    // Simulate ad loading and showing
    // In real AdSense, you would trigger the interstitial here
    setTimeout(() => {
      setIsShowing(false);
      onComplete();
    }, 2000); // Show for 2 seconds
  }, []);

  return { showAd, isShowing };
}
