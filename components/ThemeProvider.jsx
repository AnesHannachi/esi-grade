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

function getInitialResolvedTheme() {
  if (typeof window === "undefined") return "dark"
  const stored = localStorage.getItem("esi-grade-theme") || "system"
  if (stored === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
  }
  return stored
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme)
  const [resolvedTheme, setResolvedTheme] = useState(getInitialResolvedTheme)
  const [mounted, setMounted] = useState(false)

  // Apply theme to document on mount and when resolvedTheme changes
  useEffect(() => {
    const root = document.documentElement
    root.setAttribute("data-theme", resolvedTheme)
  }, [resolvedTheme])

  // Mark as mounted after first render
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  // Listen for system theme changes
  useEffect(() => {
    if (!mounted) return

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
    const handleChange = () => {
      if (theme === "system") {
        const newResolved = mediaQuery.matches ? "dark" : "light"
        setResolvedTheme(newResolved)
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

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const themes = ["light", "dark", "system"]
      const currentIndex = themes.indexOf(prev)
      return themes[(currentIndex + 1) % themes.length]
    })
  }, [])

  const setThemeExplicit = useCallback((t) => {
    setTheme(t)
  }, [])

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