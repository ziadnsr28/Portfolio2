import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Send, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'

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

export const Contact: React.FC = () => {
  const { t, language } = useLanguage()
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    message: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState<string>('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    // Clear error for that field if user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const validate = (): boolean => {
    const newErrors: FormErrors = {}
    if (!formData.name.trim()) {
      newErrors.name = language === 'ar' ? 'يرجى إدخال الاسم' : 'Name is required'
    }

    if (!formData.email.trim()) {
      newErrors.email = language === 'ar' ? 'يرجى إدخال البريد الإلكتروني' : 'Email is required'
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(formData.email.trim())) {
        newErrors.email = language === 'ar' ? 'يرجى إدخال بريد إلكتروني صالح' : 'Please enter a valid email address'
      }
    }

    if (!formData.message.trim()) {
      newErrors.message = language === 'ar' ? 'يرجى إدخال الرسالة' : 'Message is required'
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
        language === 'ar'
          ? 'حدث خطأ أثناء إرسال الرسالة، يرجى المحاولة مرة أخرى أو مراسلتي مباشرة عبر البريد الإلكتروني.'
          : 'An error occurred while sending the message. Please try again or email directly.'
      )
    }
  }

  return (
    <section id="contact" className="border-b border-[var(--border)] py-16 sm:py-24 px-6 sm:px-10 overflow-hidden">
      {/* Section Header with Scroll Reveal */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="flex items-center justify-between font-mono-tech text-xs text-[var(--muted)] uppercase tracking-widest pb-10 sm:pb-14 border-b border-[var(--border)] mb-12 sm:mb-16"
      >
        <div className="flex items-center gap-3">
          <span className="text-[#C8FF00]">05 //</span>
          <span className="text-[var(--fg)]">{t.nav.contact}</span>
        </div>
        <div className="tracking-wider text-[var(--muted)]">
          {language === 'ar' ? 'تواصل معي // 2026' : 'GET IN TOUCH // 2026'}
        </div>
      </motion.div>

      {/* Main 2-Column Contact Composition */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left: Massive Typographic Headline with Scroll Reveal */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="lg:col-span-6 space-y-8"
        >
          <h2 className="font-display-condensed text-7xl sm:text-8xl lg:text-[7.5rem] uppercase tracking-tighter leading-[0.80]">
            {language === 'ar' ? (
              <>
                <span className="text-[var(--fg)] block">دعنا</span>
                <span className="text-[#C8FF00] block">نتحدث.</span>
              </>
            ) : (
              <>
                <span className="text-[var(--fg)] block">LET'S</span>
                <span className="text-[#C8FF00] block">TALK.</span>
              </>
            )}
          </h2>

          <div className="space-y-3 font-mono-tech text-xs text-[var(--muted)] uppercase tracking-widest pt-2">
            <p className="max-w-md leading-relaxed">
              {t.contact.description}
            </p>
            <div className="flex items-center gap-3 text-[var(--fg)] pt-2">
              <span className="text-[#C8FF00] font-semibold">[ LOCATION ]</span>
              <span>{t.hero.location}</span>
            </div>
            <div className="flex items-center gap-3 text-[var(--fg)]">
              <span className="text-[#C8FF00] font-semibold">[ STATUS ]</span>
              <span>{t.hero.availableShort || 'OPEN FOR OPPORTUNITIES'}</span>
            </div>
          </div>
        </motion.div>

        {/* Right: Direct Email, Socials & Minimalist Form with Scroll Reveal */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
          className="lg:col-span-6 space-y-8"
        >
          {/* Prominent Direct Email */}
          <div className="border-b border-[var(--border)] pb-6 space-y-4">
            <div>
              <span className="font-mono-tech text-[10px] text-[var(--dim)] uppercase tracking-widest block mb-2">
                DIRECT INQUIRIES //
              </span>
              <a
                href="mailto:ziadnsr28@gmail.com"
                className="font-display-condensed text-xl sm:text-2xl text-[var(--fg)] hover:text-[#C8FF00] transition-colors uppercase tracking-tight flex items-center justify-between"
              >
                <span>ZIADNSR28@GMAIL.COM</span>
                <ArrowUpRight size={18} className="text-[#C8FF00]" />
              </a>
            </div>

            {/* Direct Social Links */}
            <div className="flex items-center gap-6 pt-2 font-mono-tech text-xs uppercase tracking-widest border-t border-[var(--border)]/50">
              <a
                href="https://github.com/ziadnsr28"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[var(--muted)] hover:text-[#C8FF00] transition-colors"
              >
                <span>GITHUB</span>
                <ArrowUpRight size={13} className="text-[#C8FF00]" />
              </a>
              <a
                href="https://www.linkedin.com/in/ziad-elmezayen-7b371a249/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[var(--muted)] hover:text-[#C8FF00] transition-colors"
              >
                <span>LINKEDIN</span>
                <ArrowUpRight size={13} className="text-[#C8FF00]" />
              </a>
            </div>
          </div>

          {/* Minimalist 1px Underline Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-6 font-mono-tech">
            <div className="space-y-1">
              <label className="text-[10px] text-[var(--muted)] tracking-widest block">
                {language === 'ar' ? 'الاسم' : '01 // Name'}
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={status === 'submitting'}
                placeholder={language === 'ar' ? 'اسمك الكريم' : 'Your name'}
                className={`w-full bg-transparent border-b ${
                  errors.name ? 'border-red-500' : 'border-[var(--border)] focus:border-[#C8FF00]'
                } py-2 text-xs text-[var(--fg)] tracking-wider outline-none transition-colors placeholder:text-[var(--dim)]`}
              />
              {errors.name && (
                <span className="text-[10px] text-red-500 font-medium block pt-1 tracking-wider">
                  {errors.name}
                </span>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-[var(--muted)] tracking-widest block">
                {language === 'ar' ? 'البريد الإلكتروني' : '02 // Email'}
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={status === 'submitting'}
                placeholder={language === 'ar' ? 'بريدك الإلكتروني' : 'name@example.com'}
                className={`w-full bg-transparent border-b ${
                  errors.email ? 'border-red-500' : 'border-[var(--border)] focus:border-[#C8FF00]'
                } py-2 text-xs text-[var(--fg)] tracking-wider outline-none transition-colors placeholder:text-[var(--dim)]`}
              />
              {errors.email && (
                <span className="text-[10px] text-red-500 font-medium block pt-1 tracking-wider">
                  {errors.email}
                </span>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-[var(--muted)] tracking-widest block">
                {language === 'ar' ? 'الرسالة' : '03 // Message'}
              </label>
              <textarea
                rows={3}
                name="message"
                value={formData.message}
                onChange={handleChange}
                disabled={status === 'submitting'}
                placeholder={language === 'ar' ? 'تفاصيل المشروع أو الاستفسار' : 'Project details or inquiry'}
                className={`w-full bg-transparent border-b ${
                  errors.message ? 'border-red-500' : 'border-[var(--border)] focus:border-[#C8FF00]'
                } py-2 text-xs text-[var(--fg)] tracking-wider outline-none transition-colors resize-none placeholder:text-[var(--dim)]`}
              />
              {errors.message && (
                <span className="text-[10px] text-red-500 font-medium block pt-1 tracking-wider">
                  {errors.message}
                </span>
              )}
            </div>

            {/* Success Feedback Banner */}
            {status === 'success' && (
              <div className="p-3.5 border border-[#C8FF00]/40 bg-[#C8FF00]/10 text-xs text-[var(--fg)] flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#C8FF00] shrink-0 mt-0.5" />
                <span className="font-sans leading-relaxed">
                  {language === 'ar'
                    ? 'تم إرسال رسالتك بنجاح، شكرًا لتواصلك معي.'
                    : 'Your message has been sent successfully. Thank you for reaching out.'}
                </span>
              </div>
            )}

            {/* Error Feedback Banner */}
            {status === 'error' && (
              <div className="p-3.5 border border-red-500/40 bg-red-500/10 text-xs text-red-400 flex items-start gap-2.5">
                <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
                <span className="font-sans leading-relaxed">{errorMessage}</span>
              </div>
            )}

            <div className="pt-2 flex items-center justify-between">
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="group inline-flex items-center gap-3 px-7 py-3.5 bg-[#C8FF00] text-black font-mono-tech text-xs font-bold uppercase tracking-widest hover:bg-[var(--fg)] hover:text-[var(--bg)] disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-xs"
              >
                {status === 'submitting' ? (
                  <>
                    <span>{language === 'ar' ? 'جاري الإرسال...' : 'SENDING...'}</span>
                    <Loader2 size={13} className="animate-spin" />
                  </>
                ) : status === 'success' ? (
                  <>
                    <span>{language === 'ar' ? 'تم الإرسال ✓' : 'SENT ✓'}</span>
                    <CheckCircle2 size={13} />
                  </>
                ) : (
                  <>
                    <span>{t.contact.sendMessage}</span>
                    <Send size={13} className="group-hover:translate-x-1 transition-transform rtl:group-hover:-translate-x-1" />
                  </>
                )}
              </button>

              <span className="text-[10px] text-[var(--dim)] uppercase tracking-widest">
                [ RESPONSE &lt; 24H ]
              </span>
            </div>
          </form>
        </motion.div>
      </div>
    </section>
  )
}
