"use client"

import { createContext, useContext, useEffect, useState, useCallback, useLayoutEffect } from "react"

const ThemeContext = createContext({
  theme: "system",
  resolvedTheme: "dark",
  toggleTheme: () => {},
  setTheme: () => {},
  mounted: false,
})

function getInitialTheme() {
  if (typeof window === "undefined") return "system"
  return localStorage.getItem("esi-grade-theme") || "system"
}

function resolveTheme(theme) {
  if (typeof window === "undefined") return "dark"
  if (theme === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
  }
  return theme
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme)
  const [resolvedTheme, setResolvedTheme] = useState(() => resolveTheme(getInitialTheme()))
  const [mounted, setMounted] = useState(false)

  // Apply theme to document whenever resolvedTheme changes
  useEffect(() => {
    const root = document.documentElement
    root.setAttribute("data-theme", resolvedTheme)
  }, [resolvedTheme])

  // Mark as mounted after first render
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  // Listen for system theme changes (only matters when theme === "system")
  useEffect(() => {
    if (!mounted) return

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
    const handleChange = () => {
      if (theme === "system") {
        setResolvedTheme(mediaQuery.matches ? "dark" : "light")
      }
    }

    mediaQuery.addEventListener("change", handleChange)
    return () => mediaQuery.removeEventListener("change", handleChange)
  }, [theme, mounted])

  // Persist theme changes
  useEffect(() => {
    if (!mounted) return
    localStorage.setItem("esi-grade-theme", theme)
  }, [theme, mounted])

  // Update resolvedTheme immediately when theme changes (not "system")
  const updateResolvedTheme = useCallback((newTheme) => {
    setResolvedTheme(resolveTheme(newTheme))
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const themes = ["light", "dark", "system"]
      const currentIndex = themes.indexOf(prev)
      const nextTheme = themes[(currentIndex + 1) % themes.length]
      // Update resolvedTheme immediately for instant UI change
      updateResolvedTheme(nextTheme)
      return nextTheme
    })
  }, [updateResolvedTheme])

  const setThemeExplicit = useCallback((t) => {
    setTheme(t)
    updateResolvedTheme(t)
  }, [updateResolvedTheme])

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, toggleTheme, setTheme: setThemeExplicit, mounted }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}