export interface TechItem {
  name: string
  category: 'core' | 'framework' | 'styling' | 'tooling'
  level?: string
}

export const techStack: TechItem[] = [
  { name: 'HTML5', category: 'core' },
  { name: 'CSS3', category: 'core' },
  { name: 'JavaScript', category: 'core' },
  { name: 'TypeScript', category: 'core' },
  { name: 'React', category: 'framework' },
  { name: 'Responsive Design', category: 'styling' },
  { name: 'Tailwind CSS', category: 'styling' },
  { name: 'Bootstrap', category: 'styling' },
  { name: 'Git & GitHub', category: 'tooling' },
  { name: 'REST APIs', category: 'core' },
]
