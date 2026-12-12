import React from 'react'
import Logo from '../Logo'
import { useLanguage } from '../../hooks/useLanguage'

export const NotFound: React.FC = () => {
  const { language } = useLanguage()
  const isArabic = language === 'ar'

  return (
    <main className="min-h-[100svh] bg-[var(--bg)] text-[var(--text)] flex flex-col justify-between px-6 sm:px-10 py-10">
      <div className="max-w-[1280px] mx-auto w-full flex items-center justify-between">
        <a href="/" aria-label="Ziad Elmezayen">
          <Logo variant="horizontal" height={28} />
        </a>
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--muted)]">
          404
        </span>
      </div>

      <div className="max-w-[1280px] mx-auto w-full py-16 space-y-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--accent)]">
          {isArabic ? 'الصفحة غير موجودة' : 'Page not found'}
        </p>
        <h1
          className="font-display uppercase leading-[0.86] text-[var(--text)] tracking-tight"
          style={{ fontSize: 'clamp(6rem, 22vw, 15rem)' }}
        >
          404
        </h1>
        <p className="text-base sm:text-lg text-[var(--muted)] max-w-md leading-relaxed">
          {isArabic
            ? 'الرابط الذي طلبته غير متاح أو تم نقله. يمكنك العودة إلى الصفحة الرئيسية.'
            : 'The page you requested does not exist or moved. Return to the main portfolio.'}
        </p>
        <div className="pt-2">
          <a
            href="/"
            className="v3-pill-btn v3-pill-btn-primary"
          >
            {isArabic ? 'العودة للرئيسية' : 'Back to portfolio'}
          </a>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto w-full text-xs text-[var(--muted)]">
        Ziad Elmezayen — Cairo, Egypt
      </div>
    </main>
  )
}

export default NotFound
