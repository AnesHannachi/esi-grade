"use client"

import { createContext, useContext, useEffect, useState, useCallback, useLayoutEffect } from "react"

/* Deux thèmes uniquement : clair et sombre (pas de suivi du thème de l'appareil). */
export const THEME_STORAGE_KEY = "esi-grade-theme"
export const DEFAULT_THEME = "light"

const ThemeContext = createContext({
  theme: DEFAULT_THEME,
  toggleTheme: () => {},
  setTheme: () => {},
  mounted: false,
})

function readStoredTheme() {
  if (typeof window === "undefined") return DEFAULT_THEME
  const stored = localStorage.getItem(THEME_STORAGE_KEY)
  return stored === "dark" || stored === "light" ? stored : DEFAULT_THEME
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readStoredTheme)
  const [mounted, setMounted] = useState(false)

  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme)
    if (mounted) localStorage.setItem(THEME_STORAGE_KEY, theme)
  }, [theme, mounted])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"))
  }, [])

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme, mounted }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
