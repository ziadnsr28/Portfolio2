import React from 'react'
import { useLanguage } from '../../hooks/useLanguage'
import { RevealItem, SectionReveal, Stagger } from '../motion/SectionReveal'

export const Stats: React.FC = () => {
  const { t } = useLanguage()

  const items = [
    { value: t.stats.hoursValue, label: t.stats.hours },
    { value: t.stats.projectsValue, label: t.stats.projects },
    { value: t.stats.technologiesValue, label: t.stats.technologies },
  ]

  return (
    <SectionReveal
      id="stats"
      label={t.stats.sectionLabel}
      className="py-16 px-6 border-b border-[var(--border)] bg-[var(--surface)]"
    >
      <Stagger className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {items.map((item) => (
          <RevealItem key={item.label}>
            <div className="p-6 border border-[var(--border)] bg-[var(--bg)]">
              <div className="font-display text-4xl text-[#d4ff3f]">{item.value}</div>
              <div className="text-xs font-mono text-[var(--muted)] uppercase tracking-wider mt-2">
                {item.label}
              </div>
            </div>
          </RevealItem>
        ))}
      </Stagger>
    </SectionReveal>
  )
}
