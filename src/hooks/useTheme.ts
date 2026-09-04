import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { queryClient } from '../lib/queryClient'

export type Theme = 'dark' | 'light'

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark'
  try {
    const stored = localStorage.getItem('theme') as Theme | null
    if (stored === 'dark' || stored === 'light') {
      return stored
    }
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    return systemDark ? 'dark' : 'light'
  } catch {
    return 'dark'
  }
}

export function useTheme() {
  const { data: theme = getInitialTheme() } = useQuery<Theme>({
    queryKey: ['theme'],
    queryFn: getInitialTheme,
    staleTime: Infinity,
  })

  // Listen for system theme changes if user hasn't explicitly set a preference
  useEffect(() => {
    if (typeof window === 'undefined') return
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    
    const handleSystemChange = (e: MediaQueryListEvent) => {
      const stored = localStorage.getItem('theme')
      if (!stored) {
        const nextTheme: Theme = e.matches ? 'dark' : 'light'
        queryClient.setQueryData(['theme'], nextTheme)
        document.documentElement.setAttribute('data-theme', nextTheme)
      }
    }

    mediaQuery.addEventListener('change', handleSystemChange)
    return () => mediaQuery.removeEventListener('change', handleSystemChange)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem('theme', nextTheme)
    } catch {
      // ignore
    }
    queryClient.setQueryData(['theme'], nextTheme)
    document.documentElement.setAttribute('data-theme', nextTheme)
  }

  const setTheme = (newTheme: Theme) => {
    try {
      localStorage.setItem('theme', newTheme)
    } catch {
      // ignore
    }
    queryClient.setQueryData(['theme'], newTheme)
    document.documentElement.setAttribute('data-theme', newTheme)
  }

  return {
    theme,
    isDark: theme === 'dark',
    toggleTheme,
    setTheme,
  }
}
