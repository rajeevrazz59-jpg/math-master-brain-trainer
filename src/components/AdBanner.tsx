import React, { useEffect, useState } from 'react';
import { cn } from '../utils';

interface AdBannerProps {
  className?: string;
  slot?: string;
  format?: 'auto' | 'fluid' | 'rectangle';
}

export default function AdBanner({ className, slot, format = 'auto' }: AdBannerProps) {
  const [adFailed, setAdFailed] = useState(false);
  const adClientId = import.meta.env.VITE_AD_CLIENT_ID;

  useEffect(() => {
    // In a real production environment, this would load the Google AdSense script
    // and initialize the ad. For now, we show a professional placeholder.
    try {
      if (typeof window !== 'undefined' && (window as any).adsbygoogle) {
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
      }
    } catch (e) {
      console.error('AdSense error:', e);
      setAdFailed(true);
    }
  }, []);

  if (!adClientId || adClientId.includes('XXXX')) {
    // Professional Placeholder for development
    return (
      <div className={cn(
        "w-full bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center p-4 min-h-[100px] overflow-hidden relative group",
        className
      )}>
        <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-gray-200 rounded text-[8px] font-bold text-gray-400 uppercase tracking-widest">
          Sponsored
        </div>
        <div className="w-8 h-8 bg-gray-100 rounded-lg mb-2 flex items-center justify-center">
          <div className="w-4 h-4 border-2 border-gray-200 rounded-sm" />
        </div>
        <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">Ad Space</p>
        <div className="absolute inset-0 bg-blue-500/0 group-hover:bg-blue-500/5 transition-colors pointer-events-none" />
      </div>
    );
  }

  return (
    <div className={cn("w-full overflow-hidden flex justify-center", className)}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={adClientId}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
