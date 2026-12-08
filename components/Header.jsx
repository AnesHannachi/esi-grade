"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { Sun, Moon, Monitor } from "lucide-react"
import { useTheme } from "@/components/ThemeProvider"

const steps = [
  { href: "/semesters", label: "Année et semestre" },
  { href: "/grades", label: "Saisie des notes" },
  { href: "/results", label: "Résultats" },
]

function ThemeIcon({ theme }) {
  switch (theme) {
    case "light":
      return <Sun aria-hidden="true" />
    case "dark":
      return <Moon aria-hidden="true" />
    default:
      return <Monitor aria-hidden="true" />
  }
}

const themeLabels = {
  light: "Mode clair",
  dark: "Mode sombre",
  system: "Système",
}

export default function Header({ title = "ESI-Grade" }) {
  const pathname = usePathname()
  const activeStep = steps.findIndex((step) => pathname === step.href || pathname.startsWith(`${step.href}/`))
  const { theme, toggleTheme, mounted } = useTheme()

  // During SSR/static generation, use default values
  const currentTheme = mounted ? theme : "system"

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <Link href="/" className="app-brand" aria-label="ESI-Grade, accueil">
          <Image
            src="/esi-grade-logo.png"
            alt=""
            width={200}
            height={80}
            priority
          />
        </Link>

        <span className="app-page-title">{title}</span>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {activeStep >= 0 && (
            <nav className="flow-progress" aria-label="Progression du calcul">
              <ol>
                {steps.map((step, index) => {
                  const isActive = index === activeStep
                  const isComplete = index < activeStep
                  return (
                    <li key={step.href} className={isActive ? "is-active" : isComplete ? "is-complete" : ""} aria-current={isActive ? "step" : undefined}>
                      <span className="flow-step-marker" aria-hidden="true">{isComplete ? "✓" : index + 1}</span>
                      <span className="flow-step-label">{step.label}</span>
                    </li>
                  )
                })}
              </ol>
            </nav>
          )}

          <button
            onClick={toggleTheme}
            className="theme-toggle"
            aria-label={`Changer de thème (actuel: ${themeLabels[currentTheme]})`}
            title={themeLabels[currentTheme]}
            disabled={!mounted}
          >
            <ThemeIcon theme={currentTheme} />
          </button>
        </div>
      </div>
    </header>
  )
}