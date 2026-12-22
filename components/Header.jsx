"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Sun, Moon } from "lucide-react"
import { DEFAULT_THEME, useTheme } from "@/components/ThemeProvider"

const steps = [
  { href: "/semesters", label: "Niveau" },
  { href: "/grades", label: "Notes" },
  { href: "/results", label: "Résultats" },
]

export default function Header({ title = "ESI-Grade" }) {
  const pathname = usePathname()
  const activeStep = steps.findIndex((step) => pathname === step.href || pathname.startsWith(`${step.href}/`))
  const { theme, toggleTheme, mounted } = useTheme()
  const isDark = (mounted ? theme : DEFAULT_THEME) === "dark"

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <Link href="/" className="app-brand" aria-label="ESI-Grade, accueil">
          {/* Logo monochrome colorisé par CSS (mask) : visible en clair comme en sombre */}
          <span className="app-logo" aria-hidden="true" />
        </Link>

        <span className="sr-only">{title}</span>

        <div className="app-header-actions">
          {activeStep >= 0 && (
            <nav className="flow-progress" aria-label="Progression du calcul">
              <ol>
                {steps.map((step, index) => {
                  const isActive = index === activeStep
                  const isComplete = index < activeStep
                  return (
                    <li key={step.href} className={isActive ? "is-active" : isComplete ? "is-complete" : ""} aria-current={isActive ? "step" : undefined}>
                      <span className="flow-step-marker" aria-hidden="true">{index + 1}</span>
                      <span className="flow-step-label">{step.label}</span>
                    </li>
                  )
                })}
              </ol>
            </nav>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            className="theme-toggle"
            aria-label={isDark ? "Passer en mode clair" : "Passer en mode sombre"}
            title={isDark ? "Mode clair" : "Mode sombre"}
          >
            {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  )
}
