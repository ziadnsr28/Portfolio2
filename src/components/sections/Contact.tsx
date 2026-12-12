import React, { useEffect, useRef, useState } from 'react'
import { Check, Copy, Loader2, AlertCircle } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { DURATIONS, gsap, GSAP_EASE, prefersReducedMotion } from '../../lib/motion'
import { useLineMaskReveal } from '../../lib/splitReveal'
import { useMagnetic } from '../../lib/magnetic'

interface FormData {
  name: string
  email: string
  message: string
}

interface FormErrors {
  name?: string
  email?: string
  message?: string
}

const EMAIL_ADDRESS = 'ziadnsr28@gmail.com'

const AnimatedCheckmark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`w-4 h-4 shrink-0 ${className}`}
    aria-hidden="true"
  >
    <path d="M5 13l4 4L19 7" className="v3-check-draw-path" />
  </svg>
)

export const Contact: React.FC = React.memo(function Contact() {
  const { t, language } = useLanguage()
  const isArabic = language === 'ar'

  const sectionRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const descRef = useRef<HTMLParagraphElement>(null)
  const submitBtnRef = useRef<HTMLButtonElement>(null)

  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    message: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [copied, setCopied] = useState(false)

  useLineMaskReveal(headingRef, [language])
  useMagnetic(submitBtnRef, status !== 'submitting')

  useEffect(() => {
    const desc = descRef.current
    if (!desc) return

    const reduce = prefersReducedMotion()
    const ctx = gsap.context(() => {
      gsap.fromTo(
        desc,
        { opacity: 0, y: reduce ? 0 : 24 },
        {
          opacity: 1,
          y: 0,
          duration: reduce ? DURATIONS.micro : DURATIONS.standard,
          ease: GSAP_EASE.expoOut,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: desc,
            start: 'top 86%',
            once: true,
          },
        }
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [language])

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    } catch {
      window.location.href = `mailto:${EMAIL_ADDRESS}`
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (status === 'success' || status === 'error') {
      setStatus('idle')
    }
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const validate = (): boolean => {
    const newErrors: FormErrors = {}
    if (!formData.name.trim()) {
      newErrors.name = isArabic ? 'يرجى إدخال الاسم' : 'Name is required'
    }
    if (!formData.email.trim()) {
      newErrors.email = isArabic ? 'يرجى إدخال البريد الإلكتروني' : 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = isArabic
        ? 'يرجى إدخال بريد إلكتروني صالح'
        : 'Please enter a valid email address'
    }
    if (!formData.message.trim()) {
      newErrors.message = isArabic ? 'يرجى إدخال الرسالة' : 'Message is required'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setStatus('submitting')
    setErrorMessage('')

    try {
      const response = await fetch('https://formsubmit.co/ajax/ziadnsr28@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          message: formData.message.trim(),
          _replyto: formData.email.trim(),
          _subject: `New Portfolio Message from ${formData.name.trim()}`,
          _template: 'table',
          _captcha: 'false',
        }),
      })

      if (response.ok) {
        setStatus('success')
        setFormData({ name: '', email: '', message: '' })
        setErrors({})
      } else {
        throw new Error('Failed to send message')
      }
    } catch {
      setStatus('error')
      setErrorMessage(
        isArabic
          ? 'حدث خطأ أثناء إرسال الرسالة، يرجى المحاولة مرة أخرى أو مراسلتي مباشرة عبر البريد الإلكتروني.'
          : 'An error occurred while sending the message. Please try again or email directly.'
      )
    }
  }

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-heading"
      className="v3-contain-section py-20 sm:py-28 px-6 sm:px-10 border-b border-[var(--v3-line)]"
    >
      <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left Column: Heading, Availability, Location & Status */}
        <div className="lg:col-span-5 space-y-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--v3-accent)]">
            {t.nav.contact}
          </p>

          <h2
            ref={headingRef}
            id="contact-heading"
            className={`uppercase text-[var(--v3-text)] tracking-tight leading-[0.9] ${
              isArabic ? 'font-arabic font-black leading-[1.1]' : 'font-display'
            }`}
            style={{ fontSize: 'clamp(3.2rem, 7vw, 5.75rem)' }}
          >
            {isArabic ? 'دعنا نتحدث.' : "Let's talk."}
          </h2>

          <p
            ref={descRef}
            className="text-base sm:text-lg leading-relaxed text-[var(--v3-muted)] max-w-md"
          >
            {t.contact.description}
          </p>

          <div className="space-y-4 pt-2 border-t border-[var(--v3-line)] text-sm">
            <div className="flex items-center justify-between pt-4">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--v3-muted)]">
                {t.contact.location}
              </span>
              <span className="font-semibold text-[var(--v3-text)]">
                {isArabic ? 'القاهرة، مصر' : 'Cairo, Egypt'}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--v3-muted)]">
                {isArabic ? 'الحالة' : 'Status'}
              </span>
              <span className="inline-flex items-center gap-2 font-semibold text-[var(--v3-text)]">
                <span className="w-2 h-2 bg-emerald-400 animate-pulse v3-rounded-dot inline-block" />
                <span>{isArabic ? 'متاح للعمل' : 'Available for work'}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Copy Email + Socials + Underlined Form */}
        <div className="lg:col-span-7 space-y-10">
          {/* Email Copy Button + Social Links */}
          <div className="space-y-4 pb-8 border-b border-[var(--v3-line)]">
            <div className="relative flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="group v3-email-roll inline-flex items-center gap-3 text-xl sm:text-3xl font-extrabold lowercase tracking-tight text-[var(--v3-text)] cursor-pointer"
                aria-label="Copy email address"
              >
                <span dir="ltr" className="v3-roll-clip relative inline-block overflow-hidden align-top leading-[1.28] py-[1px]">
                  <span className="v3-roll-primary block">{EMAIL_ADDRESS}</span>
                  <span
                    aria-hidden="true"
                    className="v3-roll-secondary block absolute inset-x-0 top-[1px] text-[var(--v3-accent)]"
                  >
                    {EMAIL_ADDRESS}
                  </span>
                </span>
                {copied ? (
                  <Check size={20} className="text-emerald-400 shrink-0" />
                ) : (
                  <Copy
                    size={18}
                    className="text-[var(--v3-muted)] group-hover:text-[var(--v3-accent)] transition-colors duration-300 shrink-0"
                  />
                )}
              </button>

              {copied && (
                <span
                  role="status"
                  className="px-3.5 py-1.5 bg-[var(--v3-card)] border border-[var(--v3-line)] v3-rounded-pill text-xs font-bold text-[var(--v3-accent)]"
                >
                  {isArabic ? 'تم نسخ البريد' : 'Email copied'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-6 text-sm font-bold">
              <a
                href="https://github.com/ziadnsr28"
                target="_blank"
                rel="noopener noreferrer"
                className="v3-link-underline text-[var(--v3-muted)] hover:text-[var(--v3-accent)] transition-colors duration-300"
              >
                GitHub ↗
              </a>
              <a
                href="https://www.linkedin.com/in/ziad-elmezayen-7b371a249/"
                target="_blank"
                rel="noopener noreferrer"
                className="v3-link-underline text-[var(--v3-muted)] hover:text-[var(--v3-accent)] transition-colors duration-300"
              >
                LinkedIn ↗
              </a>
            </div>
          </div>

          {/* Underlined Form (FormSubmit retained) */}
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div className="space-y-1.5">
              <label
                htmlFor="contact-name"
                className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--v3-muted)] block"
              >
                {isArabic ? '01 // الاسم' : '01 // Name'}
              </label>
              <div className="v3-input-wrap relative">
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={status === 'submitting'}
                  placeholder={isArabic ? 'اسمك الكريم' : 'Your name'}
                  className={`w-full bg-transparent border-b ${
                    errors.name ? 'border-red-500' : 'border-[var(--v3-line)]'
                  } py-3 text-sm text-[var(--v3-text)] outline-none transition-colors placeholder:text-[var(--v3-muted)]/60`}
                />
                {!errors.name && <span aria-hidden="true" className="v3-input-focus-line" />}
              </div>
              {errors.name && (
                <span className="text-xs text-red-400 block pt-1">{errors.name}</span>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-email"
                className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--v3-muted)] block"
              >
                {isArabic ? '02 // البريد الإلكتروني' : '02 // Email'}
              </label>
              <div className="v3-input-wrap relative">
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={status === 'submitting'}
                  placeholder={isArabic ? 'بريدك الإلكتروني' : 'name@example.com'}
                  className={`w-full bg-transparent border-b ${
                    errors.email ? 'border-red-500' : 'border-[var(--v3-line)]'
                  } py-3 text-sm text-[var(--v3-text)] outline-none transition-colors placeholder:text-[var(--v3-muted)]/60`}
                />
                {!errors.email && <span aria-hidden="true" className="v3-input-focus-line" />}
              </div>
              {errors.email && (
                <span className="text-xs text-red-400 block pt-1">{errors.email}</span>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-message"
                className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--v3-muted)] block"
              >
                {isArabic ? '03 // الرسالة' : '03 // Message'}
              </label>
              <div className="v3-input-wrap relative">
                <textarea
                  id="contact-message"
                  rows={3}
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  disabled={status === 'submitting'}
                  placeholder={isArabic ? 'تفاصيل المشروع أو الاستفسار' : 'Project details or inquiry'}
                  className={`w-full bg-transparent border-b ${
                    errors.message ? 'border-red-500' : 'border-[var(--v3-line)]'
                  } py-3 text-sm text-[var(--v3-text)] outline-none transition-colors resize-none placeholder:text-[var(--v3-muted)]/60`}
                />
                {!errors.message && <span aria-hidden="true" className="v3-input-focus-line" />}
              </div>
              {errors.message && (
                <span className="text-xs text-red-400 block pt-1">{errors.message}</span>
              )}
            </div>

            {status === 'success' && (
              <div className="p-4 border border-[var(--v3-accent)]/40 bg-[var(--v3-card)] v3-rounded-frame text-xs sm:text-sm text-[var(--v3-text)] flex items-start gap-2.5">
                <AnimatedCheckmark className="text-[var(--v3-accent)] mt-0.5" />
                <span>
                  {isArabic
                    ? 'تم إرسال رسالتك بنجاح، شكرًا لتواصلك معي.'
                    : 'Your message has been sent successfully. Thank you for reaching out.'}
                </span>
              </div>
            )}

            {status === 'error' && (
              <div className="p-4 border border-red-500/40 bg-red-500/10 v3-rounded-frame text-xs sm:text-sm text-red-400 flex items-start gap-2.5">
                <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
              <button
                ref={submitBtnRef}
                type="submit"
                disabled={status === 'submitting'}
                className="v3-pill-btn v3-pill-btn-primary disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {status === 'submitting' ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>{isArabic ? 'جاري الإرسال...' : 'Sending...'}</span>
                  </>
                ) : status === 'success' ? (
                  <>
                    <AnimatedCheckmark />
                    <span>{isArabic ? 'تم الإرسال' : 'Message sent'}</span>
                  </>
                ) : (
                  <span>{t.contact.sendMessage}</span>
                )}
              </button>

              <span className="text-xs font-semibold text-[var(--v3-muted)]">
                {isArabic ? 'الرد خلال أقل من 24 ساعة' : 'Response < 24h'}
              </span>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
})

export default Contact
