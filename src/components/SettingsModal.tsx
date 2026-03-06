import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Volume2, VolumeX, Zap, Info, User, Shield, ChevronLeft } from 'lucide-react';
import { GameSettings } from '../types';
import { saveSettings, cn } from '../utils';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  onSettingsChange: (settings: GameSettings) => void;
}

export default function SettingsModal({ isOpen, onClose, settings, onSettingsChange }: SettingsModalProps) {
  const [showPrivacy, setShowPrivacy] = useState(false);

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSettings = { ...settings, username: e.target.value.slice(0, 15) };
    onSettingsChange(newSettings);
    saveSettings(newSettings);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    const newSettings = { ...settings, volume: newVolume, soundEnabled: newVolume > 0 };
    onSettingsChange(newSettings);
    saveSettings(newSettings);
  };

  const handleIntensityChange = (intensity: 'LOW' | 'MEDIUM' | 'HIGH') => {
    const newSettings = { ...settings, animationIntensity: intensity };
    onSettingsChange(newSettings);
    saveSettings(newSettings);
  };

  const toggleSound = () => {
    const newSettings = { ...settings, soundEnabled: !settings.soundEnabled };
    onSettingsChange(newSettings);
    saveSettings(newSettings);
  };

  const handleClose = () => {
    setShowPrivacy(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-sm bg-white rounded-[32px] shadow-2xl overflow-hidden"
          >
            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2">
                  {showPrivacy && (
                    <button 
                      onClick={() => setShowPrivacy(false)}
                      className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5 text-gray-500" />
                    </button>
                  )}
                  <h2 className="text-2xl font-black text-gray-900">
                    {showPrivacy ? 'Privacy Policy' : 'Settings'}
                  </h2>
                </div>
                <button 
                  onClick={handleClose}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-gray-400" />
                </button>
              </div>

              <AnimatePresence mode="wait">
                {!showPrivacy ? (
                  <motion.div
                    key="settings"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="space-y-8"
                  >
                    {/* Username Control */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                          <User className="w-5 h-5" />
                        </div>
                        <span className="font-bold text-gray-700">Display Name</span>
                      </div>
                      <input
                        type="text"
                        maxLength={15}
                        value={settings.username}
                        onChange={handleUsernameChange}
                        placeholder="Enter your name"
                        className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-emerald-500 focus:bg-white transition-all outline-none font-bold text-gray-700"
                      />
                      <p className="text-[10px] text-gray-400 px-1">This name will appear on the global leaderboard.</p>
                    </div>

                    {/* Volume Control */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                            {settings.soundEnabled && settings.volume > 0 ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                          </div>
                          <span className="font-bold text-gray-700">Volume</span>
                        </div>
                        <button 
                          onClick={toggleSound}
                          className={cn(
                            "px-3 py-1 rounded-lg text-xs font-bold transition-all",
                            settings.soundEnabled ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-400"
                          )}
                        >
                          {settings.soundEnabled ? 'ON' : 'OFF'}
                        </button>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={settings.soundEnabled ? settings.volume : 0}
                        onChange={handleVolumeChange}
                        className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                    </div>

                    {/* Animation Intensity */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
                          <Zap className="w-5 h-5" />
                        </div>
                        <span className="font-bold text-gray-700">Animations</span>
                      </div>
                      <div className="flex bg-gray-50 p-1 rounded-xl">
                        {(['LOW', 'MEDIUM', 'HIGH'] as const).map((intensity) => (
                          <button
                            key={intensity}
                            onClick={() => handleIntensityChange(intensity)}
                            className={cn(
                              "flex-1 py-2 rounded-lg text-xs font-bold transition-all",
                              settings.animationIntensity === intensity 
                                ? "bg-white text-purple-600 shadow-sm" 
                                : "text-gray-400 hover:text-gray-600"
                            )}
                          >
                            {intensity}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Privacy Policy Link */}
                    <button
                      onClick={() => setShowPrivacy(true)}
                      className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <Shield className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transition-colors" />
                        <span className="text-sm font-bold text-gray-600">Privacy Policy</span>
                      </div>
                      <ChevronLeft className="w-4 h-4 text-gray-300 rotate-180" />
                    </button>

                    {/* Info Section */}
                    <div className="space-y-3">
                      <div className="p-4 bg-gray-50 rounded-2xl flex gap-3">
                        <Info className="w-5 h-5 text-gray-400 shrink-0" />
                        <p className="text-xs text-gray-500 leading-relaxed">
                          Settings are saved automatically to your browser's local storage.
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-[10px] text-gray-300 font-mono">User ID: {settings.userId}</p>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="privacy"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-4 max-h-[400px] overflow-y-auto pr-2 no-scrollbar"
                  >
                    <div className="space-y-4 text-sm text-gray-600 leading-relaxed">
                      <section>
                        <h4 className="font-bold text-gray-900 mb-1">Data Collection</h4>
                        <p>We only collect your display name and game scores to maintain the global leaderboard. No personal identifiable information is required.</p>
                      </section>
                      <section>
                        <h4 className="font-bold text-gray-900 mb-1">Local Storage</h4>
                        <p>Your game settings, local high scores, and daily challenge progress are stored locally on your device using browser storage.</p>
                      </section>
                      <section>
                        <h4 className="font-bold text-gray-900 mb-1">Third Parties</h4>
                        <p>We use third-party advertising services (like Google AdSense) to show ads. These services may use cookies to serve ads based on your visits to this and other websites.</p>
                      </section>
                      <section>
                        <h4 className="font-bold text-gray-900 mb-1">Consent</h4>
                        <p>By using Math Master, you consent to our privacy policy and the storage of your scores on the global leaderboard.</p>
                      </section>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                onClick={handleClose}
                className="w-full mt-8 py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-gray-800 transition-colors"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
