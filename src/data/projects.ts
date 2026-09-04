export interface Project {
  id: string
  title: string
  category: {
    en: string
    ar: string
  }
  description: {
    en: string
    ar: string
  }
  tags: string[]
  liveUrl?: string
  githubUrl?: string
  featured?: boolean
}

export const projects: Project[] = [
  {
    id: 'contacthub',
    title: 'ContactHub',
    category: {
      en: 'DASHBOARD / INTERFACE STUDY',
      ar: 'لوحة تحكم / دراسة واجهة',
    },
    description: {
      en: 'Smart contact management dashboard with dynamic search filtering, real-time analytics, and dark-mode glassmorphic UI. Engineered for fast, responsive data manipulation and seamless client-side storage.',
      ar: 'لوحة تحكم ذكية لإدارة جهات الاتصال تتميز بالبحث والفلترة الديناميكية، تحليلات فورية، وواجهة زجاجية تفاعلية. مصممة لمعالجة البيانات بسرعة وتجربة استخدام سلسة.',
    },
    tags: ['HTML5', 'CSS3', 'JavaScript', 'Local Storage', 'DOM Manipulation'],
    liveUrl: 'https://ziadnsr28.github.io/assignment9/',
    githubUrl: 'https://github.com/ziadnsr28/assignment9',
    featured: true,
  },
  {
    id: 'quizmaster',
    title: 'QuizMaster',
    category: {
      en: 'GAME LOGIC / INTERFACE STUDY',
      ar: 'منطق ألعاب / دراسة واجهة',
    },
    description: {
      en: 'Created a dynamic quiz application powered by the Open Trivia Database API with category selection, difficulty levels, score tracking, and responsive design.',
      ar: 'تطبيق اختبارات ديناميكي مدعوم بـ Open Trivia Database API مع إمكانية اختيار الفئات، مستويات الصعوبة، تتبع النتائج وتصميم متجاوب بالكامل.',
    },
    tags: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'Event Handling', 'Dynamic Rendering'],
    liveUrl: 'https://ziadnsr28.github.io/assignment12/',
    githubUrl: 'https://github.com/ziadnsr28/assignment12',
    featured: true,
  },
  {
    id: 'developer-portfolio',
    title: 'Developer Portfolio',
    category: {
      en: 'NARRATIVE / CASE-STUDY STUDY',
      ar: 'سرد رقمي / دراسة حالة',
    },
    description: {
      en: 'Designed and developed a responsive personal portfolio to showcase my projects, technical skills, and contact information. Built with modern UI, smooth animations, dark/light mode, and multilingual support.',
      ar: 'معرض أعمال شخصي متجاوب لعرض المشاريع والمهارات الفنية ومعلومات التواصل. مبني بواجهة حديثة، حركات سلسة، دعم الوضعين الليلي/النهاري واللغتين العربية والإنجليزية.',
    },
    tags: ['HTML5', 'CSS3', 'JavaScript', 'Responsive Design', 'Glassmorphism'],
    liveUrl: 'https://portfolio-route.vercel.app/',
    githubUrl: 'https://github.com/ziadnsr28/assignment10',
    featured: true,
  },
  {
    id: 'cosmos',
    title: 'COSMOS',
    category: {
      en: 'DATA VISUALIZATION / EXPLORATION',
      ar: 'تصور البيانات / استكشاف الفضاء',
    },
    description: {
      en: 'Built a responsive space dashboard using the NASA APOD and SpaceDevs APIs. Implemented live space data features including Astronomy Picture of the Day, planet information, and launch tracking. Added date search, loading states, and error handling for a smooth user experience.',
      ar: 'لوحة تحكم فضائية متجاوبة باستخدام واجهات NASA APOD و SpaceDevs APIs. تتضمن صورة اليوم الفلكية، بيانات الكواكب، وتتبع عمليات الإطلاق مع حالات التحميل والتعامل مع الأخطاء.',
    },
    tags: ['React', 'JavaScript', 'NASA API', 'Responsive Design'],
    liveUrl: 'https://cosmos-space-dashboard-route.vercel.app/',
    githubUrl: 'https://github.com/ziadnsr28/assignment12',
    featured: true,
  },
  {
    id: 'pizza-house',
    title: 'Pizza House',
    category: {
      en: 'FULL-STACK / PRODUCT STUDY',
      ar: 'تطوير متكامل / دراسة منتج',
    },
    description: {
      en: 'Full-stack pizza restaurant platform featuring secure authentication, dynamic cart management, favorites, and interactive checkout. Built with modern server-side rendering and responsive dark/light mode.',
      ar: 'منصة مطعم بيتزا متكاملة تتضمن تسجيل الدخول، سلة التسوق التفاعلية، المفضلة، ونظام الدفع. مبنية بأحدث تقنيات العرض من الخادم ودعم كامل للوضعين الليلي والنهاري.',
    },
    tags: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Auth.js', 'Prisma', 'PostgreSQL'],
    liveUrl: 'https://pizza-house-ej1m.vercel.app/',
    githubUrl: 'https://github.com/ziadnsr28/pizza-house',
    featured: true,
  },
  {
    id: 'social-app',
    title: 'Social App',
    category: {
      en: 'FULL-STACK / SOCIAL PLATFORM',
      ar: 'تطوير متكامل / منصة اجتماعية',
    },
    description: {
      en: 'Developed a responsive social media web application using React, TypeScript, and Tailwind CSS. Implemented JWT-authenticated protected routes, a dynamic news feed with post creation, and comment threads with edit/delete functionality. Managed data fetching and server state with Axios and TanStack Query, handled form validation with React Hook Form and Zod, and built full user profile management with deployment on Vercel.',
      ar: 'تطبيق تواصل اجتماعي متجاوب باستخدام React و TypeScript و Tailwind CSS. يتضمن مصادقة JWT للمسارات المحمية، خلاصة أخبار ديناميكية، سلاسل تعليقات مع التعديل والحذف، وإدارة متقدمة لحالة الخادم عبر TanStack Query.',
    },
    tags: ['React', 'TypeScript', 'Tailwind CSS', 'JWT Auth', 'Axios', 'TanStack Query', 'React Hook Form', 'Zod'],
    liveUrl: 'https://app-liart-sigma-msdglc9qwe.vercel.app/',
    githubUrl: 'https://github.com/ziadnsr28/Social-App',
    featured: true,
  },
  {
    id: 'adasa',
    title: 'Adasa – Photography Blog',
    category: {
      en: 'CONTENT / ROUTING STUDY',
      ar: 'إدارة محتوى / دراسة توجيه',
    },
    description: {
      en: 'Developed a responsive photography blog using React.js and TypeScript. Built this project specifically to practice and apply client-side routing, implementing dynamic routes for blog details and nested category pages with React Router. Implemented reusable components, category filtering, and grid/list views with pagination, focusing on responsive UI and clean architecture.',
      ar: 'مدونة تصوير فوتوغرافي متجاوبة باستخدام React.js و TypeScript لتطبيق التوجيه من جانب العميل، مع مسارات ديناميكية لتفاصيل المقالات وتصنيفات متداخلة عبر React Router وعرض شبكي وقوائم مع ترقيم الصفحات.',
    },
    tags: ['React.js', 'TypeScript', 'React Router', 'Responsive Design'],
    liveUrl: 'https://assignment-14-smoky.vercel.app/',
    githubUrl: 'https://github.com/ziadnsr28/assignment-14',
    featured: true,
  },
]
