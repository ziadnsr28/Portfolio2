import React from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import '../../styles/theme-blue.css';

export const Hero: React.FC = () => {
  const { t, language } = useLanguage();
  const isArabic = language === 'ar';

  const specs = isArabic
    ? [
        'واجهات دقيقة البكسل مطابقة للتصميم.',
        'الأداء ميزة أساسية وليس تفصيلاً متأخراً.',
        'كود نظيف يسهل على فريقك تطويره.',
      ]
    : [
        'Pixel-accurate UI, built to spec.',
        'Performance treated as a feature, not an afterthought.',
        'Clean code your team can extend.',
      ];

  return (
    <section
      id="hero"
      aria-label="Introduction"
      className={`relative w-full bg-[var(--bg)] text-[var(--text)] select-none ${
        isArabic ? 'font-arabic' : 'font-manrope'
      }`}
    >
      {/* Hero Stage (1440x900 desktop unchanged; mobile scales to ~135vw height for overlapped ZIAD + avatar) */}
      <div className="relative h-[135vw] max-h-[620px] min-h-[500px] md:h-[74svh] md:max-h-none lg:h-[100svh] lg:min-h-[640px] w-full max-w-[1440px] mx-auto overflow-hidden">
        {/* Layer 1 (z-1): Massive Solid Accent Name ("ZIAD" stays Latin in Anton) */}
        <h1
          dir="ltr"
          className="hero-ziad-word absolute top-[16%] sm:top-[12%] lg:top-[8%] inset-x-0 z-[1] text-center font-display font-normal uppercase text-[var(--accent)] pointer-events-none select-none"
          style={{
            fontSize: 'clamp(150px, 40vw, 580px)',
            lineHeight: 0.9,
            letterSpacing: '6px',
          }}
        >
          ZIAD
        </h1>

        {/* Layer 2 (z-2): Completely Static Avatar (85% height on desktop, ~90vw overlapped on mobile) */}
        <img
          src="/avatar.webp"
          alt={isArabic ? 'زياد المزين مطور واجهات أمامية' : 'Ziad Elmezayen, Front-End Developer'}
          width={921}
          height={1152}
          loading="eager"
          decoding="async"
          draggable={false}
          className="hero-avatar-mobile-mask absolute bottom-0 left-1/2 -translate-x-1/2 z-[2] w-[90vw] max-w-[400px] h-auto md:w-auto md:max-w-none md:h-[65%] lg:h-[85%] object-contain object-bottom pointer-events-none select-none"
        />

        {/* Layer 3 (z-3): Bottom 140px Linear Gradient Fade Over Avatar (desktop/tablet; mobile uses mask-image above) */}
        <div
          aria-hidden="true"
          className="hero-bottom-fade hidden md:block pointer-events-none absolute inset-x-0 bottom-0 z-[3]"
        />

        {/* Layer 5 (z-6) — Desktop Side Blocks (>= 1024px) */}
        <div className="hidden lg:block">
          {/* Left / Start Side Block */}
          <div className="absolute lg:start-[32px] xl:start-[56px] bottom-[56px] w-[280px] xl:w-[310px] z-[6]">
            <p
              className={`text-[13px] font-extrabold uppercase text-[var(--accent)] ${
                isArabic ? 'tracking-normal' : 'tracking-[3px]'
              }`}
            >
              {t.hero.title}
            </p>
            <p className="mt-[14px] text-[28px] xl:text-[32px] font-extrabold leading-[1.12] text-[var(--text)]">
              {isArabic
                ? 'أحوّل المنتجات المعقدة إلى واجهات سريعة ونظيفة.'
                : 'I turn complex products into fast, clean interfaces.'}
            </p>
            <a
              href="#projects"
              className="mt-[26px] inline-flex items-center justify-center h-[52px] px-[28px] rounded-pill bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--bg)] font-extrabold text-[15px] transition-colors duration-150"
            >
              {isArabic ? 'عرض المشاريع' : 'View projects'}
            </a>
          </div>

          {/* Right / End Side Block */}
          <div className="absolute lg:end-[32px] xl:end-[56px] bottom-[56px] w-[260px] xl:w-[284px] z-[6]">
            {specs.map((line) => (
              <p
                key={line}
                className="border-t border-[var(--hero-row-border)] py-[12px] text-[16px] font-bold leading-[1.35] text-[var(--text)]"
              >
                {line}
              </p>
            ))}
            <p className="border-t border-[var(--hero-row-border)] pt-[14px] pb-0 text-[15px] font-extrabold text-[var(--accent)]">
              {isArabic ? 'متاح للعمل' : 'Available for work'}
            </p>
          </div>
        </div>
      </div>

      {/* Tablet & Mobile (< 1024px): Side Blocks Stacked Below Avatar (Left first, then Right) */}
      <div className="lg:hidden px-6 sm:px-10 pb-16 pt-6 space-y-10 max-w-[680px] mx-auto">
        <div>
          <p
            className={`text-[13px] font-extrabold uppercase text-[var(--accent)] ${
              isArabic ? 'tracking-normal' : 'tracking-[3px]'
            }`}
          >
            {t.hero.title}
          </p>
          <p className="mt-[14px] text-[26px] sm:text-[32px] font-extrabold leading-[1.12] text-[var(--text)]">
            {isArabic
              ? 'أحوّل المنتجات المعقدة إلى واجهات سريعة ونظيفة.'
              : 'I turn complex products into fast, clean interfaces.'}
          </p>
          <a
            href="#projects"
            className="mt-[26px] inline-flex items-center justify-center h-[52px] px-[28px] rounded-pill bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--bg)] font-extrabold text-[15px] transition-colors duration-150"
          >
            {isArabic ? 'عرض المشاريع' : 'View projects'}
          </a>
        </div>

        <div>
          {specs.map((line) => (
            <p
              key={line}
              className="border-t border-[var(--hero-row-border)] py-[12px] text-[16px] font-bold leading-[1.35] text-[var(--text)]"
            >
              {line}
            </p>
          ))}
          <p className="border-t border-[var(--hero-row-border)] pt-[14px] pb-0 text-[15px] font-extrabold text-[var(--accent)]">
            {isArabic ? 'متاح للعمل' : 'Available for work'}
          </p>
        </div>
      </div>
    </section>
  );
};

export default Hero;
