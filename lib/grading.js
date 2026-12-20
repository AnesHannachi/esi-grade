// ─── Logique de notation partagée (formulaire, résultats, exports) ─────────
import { getSemester } from "@/lib/coursesData"

export const PASS_MARK = 10

/** Tolérance pour les pondérations décimales (ex. 14.29 + 14.29 + 28.57 + 42.85). */
export const isPercentComplete = (total) => Math.abs(total - 100) < 0.05

export const sumPercent = (controls) => controls.reduce((s, c) => s + (Number(c.percent) || 0), 0)

export const formatPercent = (value) => `${Math.round(value * 100) / 100}`

export const isValidGrade = (value) => {
  if (value === "" || value == null) return false
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 && n <= 20
}

/** Moyenne d'un module à partir de ses contrôles. Retourne null si rien n'est pondéré. */
export const computeModuleAverage = (controls) => {
  const total = sumPercent(controls)
  if (total === 0) return null
  const weighted = controls.reduce((s, c) => s + (parseFloat(c.value) || 0) * (Number(c.percent) || 0), 0)
  return weighted / total
}

/** Moyenne pondérée par les coefficients. items : [{ average, coefficient }] */
export const weightedAverage = (items) => {
  const totalCoef = items.reduce((s, i) => s + Number(i.coefficient ?? 1), 0)
  if (totalCoef === 0) return null
  return items.reduce((s, i) => s + Number(i.average) * Number(i.coefficient ?? 1), 0) / totalCoef
}

// ── Mentions & couleurs (une seule source de vérité) ────────────────────────
export const getMention = (score) => {
  const s = Number(score)
  if (s >= 16) return "Excellent"
  if (s >= 14) return "Très bien"
  if (s >= 12) return "Bien"
  if (s >= 10) return "Passable"
  return "Insuffisant"
}

export const getScoreTone = (score) => {
  const s = Number(score)
  if (s >= 16) return "success"
  if (s >= 12) return "primary"
  if (s >= 10) return "warning"
  return "danger"
}

export const getScoreColor = (score) => `var(--color-${getScoreTone(score)})`
export const getScoreBg = (score) => `var(--color-${getScoreTone(score)}-light)`
export const getScoreText = (score) => `var(--color-${getScoreTone(score)}-text)`

/**
 * Regroupe les résultats par UE et calcule les crédits acquis.
 * Règle LMD : semestre validé (moy ≥ 10) → tous les crédits ;
 * sinon UE validée (moy UE ≥ 10) → crédits de l'UE ;
 * sinon crédits des seuls modules ≥ 10.
 */
export const computeSemesterReport = (year, semester, grades) => {
  const average = weightedAverage(grades) ?? 0
  const semesterValidated = average >= PASS_MARK
  const semesterMeta = getSemester(year, semester)
  const hasUe = !!semesterMeta && grades.every((g) => g.ue)

  if (!hasUe) {
    return { average, semesterValidated, ues: [], hasCredits: false, creditsEarned: 0, creditsTotal: 0 }
  }

  const ues = semesterMeta.ues
    .map((u) => {
      const modules = grades.filter((g) => g.ue === u.code)
      if (modules.length === 0) return null
      const ueAverage = weightedAverage(modules) ?? 0
      const validated = ueAverage >= PASS_MARK
      let creditsEarned = 0
      if (u.credits != null) {
        if (semesterValidated || validated) creditsEarned = u.credits
        else creditsEarned = modules.reduce((s, m) => s + (m.average >= PASS_MARK ? Number(m.credits) || 0 : 0), 0)
      }
      return {
        code: u.code,
        type: u.type,
        coefficient: u.coefficient,
        credits: u.credits,
        creditsEarned,
        average: ueAverage,
        validated,
        modules,
      }
    })
    .filter(Boolean)

  const hasCredits = ues.every((u) => u.credits != null)
  return {
    average,
    semesterValidated,
    ues,
    hasCredits,
    creditsEarned: hasCredits ? ues.reduce((s, u) => s + u.creditsEarned, 0) : 0,
    creditsTotal: hasCredits ? ues.reduce((s, u) => s + u.credits, 0) : 0,
  }
}

// ── Encodage URL (base64url UTF-8) ──────────────────────────────────────────
export const encodeGrades = (data) => {
  const bytes = new TextEncoder().encode(JSON.stringify(data))
  const binary = Array.from(bytes, (b) => String.fromCharCode(b)).join("")
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "")
}

export const decodeGrades = (param) => {
  const base64 = param.replace(/ /g, "+").replace(/-/g, "+").replace(/_/g, "/")
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")
  const bytes = Uint8Array.from(atob(padded), (ch) => ch.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(bytes))
}

// ── Brouillon local (les notes survivent au rafraîchissement) ───────────────
const draftKey = (year, semester) => `esi-grade:draft:${year}-${semester}`

export const loadDraft = (year, semester) => {
  if (typeof window === "undefined") return null
  try {
    return JSON.parse(localStorage.getItem(draftKey(year, semester)) || "null")
  } catch {
    return null
  }
}

export const saveDraft = (year, semester, data) => {
  try {
    localStorage.setItem(draftKey(year, semester), JSON.stringify(data))
  } catch {
    /* stockage indisponible : on ignore */
  }
}

export const clearDraft = (year, semester) => {
  try {
    localStorage.removeItem(draftKey(year, semester))
  } catch {
    /* ignore */
  }
}
