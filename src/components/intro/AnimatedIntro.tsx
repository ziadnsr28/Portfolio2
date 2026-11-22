import React from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { Avatar } from '../avatar/Avatar';
import { useIntroController } from '../../hooks/useIntroController';
import './intro.css';

interface AnimatedIntroProps {
  onComplete?: () => void;
}

export const AnimatedIntro: React.FC<AnimatedIntroProps> = ({ onComplete }) => {
  const { t, isRTL } = useLanguage();
  const { isPlaying, currentScene, currentMood, progress, skipIntro } =
    useIntroController(onComplete);

  if (!isPlaying && currentScene === 'completed') {
    return null;
  }

  const isDarkness = currentScene === 'darkness';
  const isSleeping = currentScene === 'sleeping' || currentScene === 'light';
  const showZzz = currentScene === 'sleeping';

  // Light beam intensity and spread
  const lightOpacity = isDarkness ? 0 : currentScene === 'surprise' ? 1 : 0.85;
  const lightScale = isDarkness ? 0.4 : currentScene === 'surprise' ? 1.2 : 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome Introduction"
      className={`intro-overlay ${currentScene === 'completed' ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
    >
      {/* 1. Progress Indicator (Top Left for LTR, Top Right for RTL) */}
      <div
        className={`absolute top-6 ${isRTL ? 'right-6 sm:right-10' : 'left-6 sm:left-10'} z-30 font-mono text-xs tracking-widest text-[#7FB0FF]/70 select-none flex items-center gap-2`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#2E7CFF] animate-pulse" />
        <span>{String(progress).padStart(3, '0')}</span>
        <span className="text-white/20">/ 100</span>
      </div>

      {/* 2. Skip Intro Button (Top Right for LTR, Top Left for RTL) */}
      <button
        onClick={skipIntro}
        className={`absolute top-6 ${isRTL ? 'left-6 sm:left-10' : 'right-6 sm:right-10'} z-30 font-mono text-xs text-[#E8EEF9]/70 hover:text-[#7FB0FF] border border-white/10 hover:border-[#2E7CFF]/50 bg-white/5 hover:bg-[#2E7CFF]/10 px-3 py-1.5 rounded-none transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7CFF]`}
      >
        {t.ui.skipIntro || (isRTL ? 'تخطي المقدمة' : 'Skip Intro')}
      </button>

      {/* 3. Cinematic Light Beam from Above */}
      <div
        className="intro-light-beam"
        style={{
          opacity: lightOpacity,
          transform: `translateX(-50%) scale(${lightScale})`,
        }}
      />

      {/* 4. Center Stage Avatar Container */}
      <div
        className={`relative flex flex-col items-center justify-center transition-all duration-700 ${
          isDarkness ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}
      >
        {/* Animated Zzz while sleeping */}
        {showZzz && (
          <div className="intro-zzz-container">
            <span className="intro-zzz-item text-xs">z</span>
            <span className="intro-zzz-item text-sm">Z</span>
            <span className="intro-zzz-item text-base">Z</span>
          </div>
        )}

        {/* The Exact Avatar Component - using controlled moodOverride */}
        <div className="w-[280px] sm:w-[350px] md:w-[410px] lg:w-[460px] drop-shadow-[0_20px_60px_rgba(46,124,255,0.25)]">
          <Avatar
            moodOverride={currentMood}
            enableBlink={false}
            enableGaze={false}
            enableHover={false}
            enableFastScroll={false}
            enableInactivity={false}
            enableParallax={false}
            enableTrigger={false}
            className="w-full h-full"
          />
        </div>
      </div>

      {/* Hint to tap or move while sleeping */}
      {isSleeping && (
        <div className="absolute bottom-10 font-mono text-[11px] text-[#8592A8]/50 tracking-widest uppercase animate-pulse">
          {isRTL ? '[ انقر أو حرك الفأرة للاستيقاظ ]' : '[ TAP OR MOVE TO WAKE UP ]'}
        </div>
      )}
    </div>
  );
};

export default AnimatedIntro;
