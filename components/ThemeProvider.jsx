"use client"

import { createContext, useContext, useEffect, useState, useCallback, useLayoutEffect } from "react"

/* Deux thèmes uniquement : clair et sombre (pas de suivi du thème de l'appareil). */
// Clé « -choice » : l'ancienne clé contenait « light » même sans choix du visiteur.
// À garder synchronisés avec le script et l'attribut data-theme de app/layout.jsx.
export const THEME_STORAGE_KEY = "esi-grade-theme-choice"
export const DEFAULT_THEME = "dark"

const ThemeContext = createContext({
  theme: DEFAULT_THEME,
  toggleTheme: () => {},
  mounted: false,
})

function readStoredTheme() {
  if (typeof window === "undefined") return DEFAULT_THEME
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    return stored === "dark" || stored === "light" ? stored : DEFAULT_THEME
  } catch {
    return DEFAULT_THEME
  }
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
  }, [theme])

  const toggleTheme = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark"
    setTheme(next)
    // Enregistré uniquement quand le visiteur choisit
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      /* stockage indisponible : le choix vaut pour cette visite */
    }
  }, [theme])

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, mounted }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
