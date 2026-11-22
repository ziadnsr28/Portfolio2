import React from 'react';
import { ArrowUpRight, FileDown } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { Avatar } from '../avatar/Avatar';
import '../../styles/theme-blue.css';

export const Hero: React.FC = () => {
  const { t, language } = useLanguage();
  const isArabic = language === 'ar';

  return (
    <section
      id="hero"
      aria-label="Introduction"
      className="hero-theme-blue hero-radial-glow relative min-h-[100svh] w-full flex flex-col justify-between items-center overflow-hidden border-b border-[var(--surface)] text-[var(--text)] select-none pt-12 sm:pt-16 pb-0"
    >
      {/* Top Meta Tag & Status Badge */}
      <div className="w-full max-w-6xl px-6 sm:px-10 flex items-center justify-between z-30 font-mono text-[11px] sm:text-xs tracking-widest uppercase text-[var(--text-muted)]">
        <div className="flex items-center gap-2 text-[var(--accent-soft)]">
          <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
          <span className="font-semibold">{t.hero.title}</span>
        </div>
        <div className="tracking-wider">
          {t.hero.location}
        </div>
      </div>

      {/* Center Stage: Huge Clamped Headline with Overlapping Avatar */}
      <div className="relative w-full max-w-7xl flex flex-col items-center justify-center flex-1 my-auto px-4 sm:px-6">
        
        {/* Massive Background Headline */}
        <h1
          className={`hero-headline-gradient absolute z-10 text-center font-extrabold tracking-tighter uppercase pointer-events-none select-none transition-all duration-300 ${
            isArabic ? 'font-arabic' : 'font-display'
          }`}
          style={{
            top: '40%',
            transform: 'translateY(-50%)',
            fontSize: isArabic
              ? 'clamp(2.6rem, 9.5vw, 9.2rem)'
              : 'clamp(3.8rem, 12.8vw, 13.5rem)',
            lineHeight: 0.85,
            width: '100%',
          }}
        >
          {t.hero.greeting || (isArabic ? 'مرحباً، أنا زياد' : "HI, I'M ZIAD")}
        </h1>

        {/* Foreground Centered Avatar with Overlapping Head */}
        <div className="relative z-20 flex flex-col items-center justify-end w-full mt-auto pt-6 sm:pt-10">
          <div className="w-[280px] sm:w-[350px] md:w-[410px] lg:w-[460px] drop-shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
            <Avatar size="100%" />
          </div>
        </div>
      </div>

      {/* Bottom Supporting Strip: Tagline & Interactive CTAs */}
      <div className="w-full bg-[#04060C]/90 backdrop-blur-md border-t border-white/5 py-4 sm:py-5 px-6 sm:px-12 z-30 transition-colors">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-8">
          
          {/* Supporting Tagline */}
          <p className="font-mono text-xs sm:text-[13px] text-[var(--text-muted)] text-center sm:text-start max-w-xl leading-relaxed">
            {t.hero.tagline}
          </p>

          {/* Action CTAs with data-avatar-mood triggers */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0 font-mono text-xs">
            {/* Primary CTA: View Projects */}
            <a
              href="#projects"
              data-avatar-mood="happy"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--accent)] text-white font-bold uppercase tracking-wider rounded-none hover:bg-[var(--accent-soft)] hover:text-black transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#04060C] cursor-pointer shadow-md"
            >
              <span>{t.hero.ctaProjects}</span>
              <ArrowUpRight size={15} className="rtl:rotate-[-90deg]" />
            </a>

            {/* Secondary CTA: Download CV */}
            <a
              href="/Ziad_Elmezayen_CV_Cairo.pdf"
              download="Ziad_Elmezayen_CV_Cairo.pdf"
              target="_blank"
              rel="noopener noreferrer"
              data-avatar-mood="happy"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-transparent border border-white/20 text-[var(--text)] font-semibold uppercase tracking-wider rounded-none hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-white/5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#04060C] cursor-pointer"
            >
              <FileDown size={14} />
              <span>{t.about?.downloadCv || 'CV'}</span>
            </a>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Hero;
