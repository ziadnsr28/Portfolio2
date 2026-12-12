export interface ExperienceItem {
  id: string
  period: {
    en: string
    ar: string
  }
  title: {
    en: string
    ar: string
  }
  description: {
    en: string
    ar: string
  }
  tags?: string[]
}

export const experiences: ExperienceItem[] = [
  {
    id: 'web-foundations',
    period: {
      en: 'FEB 2026',
      ar: 'فبراير 2026',
    },
    title: {
      en: 'Web foundations',
      ar: 'أساسيات الويب',
    },
    description: {
      en: 'Building strong fundamentals across HTML5, CSS3, modern JavaScript, responsive design principles, and Git workflows.',
      ar: 'بناء أساسات برمجية قوية في HTML5 و CSS3 و JavaScript الحديثة ومبادئ التصميم المتجاوب وإدارة النسخ بـ Git.',
    },
    tags: ['HTML5', 'CSS3', 'JavaScript', 'Git'],
  },
  {
    id: 'framework-mastery',
    period: {
      en: 'MID 2026',
      ar: 'منتصف 2026',
    },
    title: {
      en: 'Framework mastery',
      ar: 'إتقان أطر العمل',
    },
    description: {
      en: 'Deepening front-end practice through modern JavaScript, TypeScript, React, Tailwind CSS, and API-driven interfaces.',
      ar: 'تعميق الممارسة في الواجهات الأمامية عبر JavaScript الحديثة، TypeScript، React، Tailwind CSS، والتكامل مع واجهات برمجة التطبيقات APIs.',
    },
    tags: ['React', 'TypeScript', 'Tailwind CSS', 'REST APIs'],
  },
  {
    id: 'project-experience',
    period: {
      en: 'LATE 2026',
      ar: 'أواخر 2026',
    },
    title: {
      en: 'Real applications',
      ar: 'تطبيقات حقيقية',
    },
    description: {
      en: 'Applying concepts through interactive dashboards, quiz experiences, personal portfolio work, and exploration tools.',
      ar: 'تطبيق المفاهيم العملية عبر بناء لوحات تحكم تفاعلية، تطبيقات اختبارات، معارض أعمال، وأدوات استكشاف متقدمة.',
    },
    tags: ['React', 'State Management', 'Interactive UI', 'Performance'],
  },
  {
    id: 'current-goals',
    period: {
      en: 'NOW',
      ar: 'الآن',
    },
    title: {
      en: 'Next.js, SSR & Redux Toolkit',
      ar: 'Next.js و SSR و Redux Toolkit',
    },
    description: {
      en: 'Mastering Next.js, SSR, Redux Toolkit while seeking a Junior React Developer role.',
      ar: 'إتقان Next.js، التصيير من جانب الخادم SSR، و Redux Toolkit مع التطلع لفرصة عمل كـ Junior React Developer.',
    },
    tags: ['Next.js', 'SSR', 'Redux Toolkit', 'Junior React Role'],
  },
]
