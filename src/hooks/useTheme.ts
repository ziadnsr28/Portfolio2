import { useQuery } from '@tanstack/react-query'
import { useEffect, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { queryClient } from '../lib/queryClient'
import { prefersReducedMotion } from '../lib/motion'

export type Theme = 'dark' | 'light'

type DocumentWithViewTransition = Document & {
  startViewTransition?: (updateCallback: () => void | Promise<void>) => {
    ready: Promise<void>
    finished: Promise<void>
  }
}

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

function syncThemeColorMeta(theme: Theme) {
  if (typeof document === 'undefined') return
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', theme === 'dark' ? '#0b0b0b' : '#f7f5f0')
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
        syncThemeColorMeta(nextTheme)
      }
    }

    mediaQuery.addEventListener('change', handleSystemChange)
    return () => mediaQuery.removeEventListener('change', handleSystemChange)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    syncThemeColorMeta(theme)
  }, [theme])

  const commitTheme = (nextTheme: Theme) => {
    try {
      localStorage.setItem('theme', nextTheme)
    } catch {
      // ignore
    }
    queryClient.setQueryData(['theme'], nextTheme)
    document.documentElement.setAttribute('data-theme', nextTheme)
    syncThemeColorMeta(nextTheme)
  }

  const toggleTheme = (e?: MouseEvent<HTMLElement>) => {
    const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark'
    const doc = document as DocumentWithViewTransition

    if (!doc.startViewTransition || prefersReducedMotion()) {
      commitTheme(nextTheme)
      return
    }

    let x = window.innerWidth / 2
    let y = 32
    if (e && (e.clientX !== 0 || e.clientY !== 0)) {
      x = e.clientX
      y = e.clientY
    } else if (e?.currentTarget) {
      const rect = e.currentTarget.getBoundingClientRect()
      x = rect.left + rect.width / 2
      y = rect.top + rect.height / 2
    } else {
      const btn = document.querySelector(
        'header button[aria-label*="mode" i], header button[aria-label*="theme" i], header button[title*="Mode" i]'
      )
      if (btn) {
        const rect = btn.getBoundingClientRect()
        x = rect.left + rect.width / 2
        y = rect.top + rect.height / 2
      }
    }

    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    )

    try {
      const transition = doc.startViewTransition(() => {
        flushSync(() => {
          commitTheme(nextTheme)
        })
      })

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 900,
              easing: 'cubic-bezier(0.76, 0, 0.24, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          )
        })
        .catch(() => {
          // ignore interrupted view transition
        })
    } catch {
      commitTheme(nextTheme)
    }
  }

  const setTheme = (newTheme: Theme) => {
    commitTheme(newTheme)
  }

  return {
    theme,
    isDark: theme === 'dark',
    toggleTheme,
    setTheme,
  }
}
