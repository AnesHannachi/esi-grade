// ─── Logique de notation partagée (formulaire, résultats, exports) ─────────
import { getModules, getSemester } from "@/lib/coursesData"

export const PASS_MARK = 10
export const CONTROL_LABELS = {
  CI: "Contrôle Intermédiaire",
  CC: "Contrôle Continu",
  CF: "Contrôle Final",
  TP: "Travaux Pratiques",
  TD: "Travaux Dirigés",
}

/**
 * Arrondi à 2 décimales, appliqué AVANT toute décision (validation, mention, crédits) :
 * ce qui est affiché et ce qui est décidé ne peuvent plus se contredire.
 * Le toFixed(6) absorbe les imprécisions binaires (9.995 * 100 = 999.4999…).
 */
export const round2 = (n) => Math.round(Number((n * 100).toFixed(6))) / 100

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

/** État de saisie d'un module. */
export const getModuleStatus = (m) => {
  const total = sumPercent(m.controls)
  const percentOk = isPercentComplete(total)
  const filled = m.controls.filter((c) => c.value !== "").length
  const invalidGrade = m.controls.some((c) => c.value !== "" && !isValidGrade(c.value))
  return { total, percentOk, invalidGrade, filled, ready: percentOk && filled === m.controls.length && !invalidGrade }
}

/**
 * Calcule tout le bulletin à partir des modules saisis (avec leurs contrôles).
 * Les moyennes sont calculées sur les valeurs exactes, puis chacune est arrondie.
 *
 * Crédits, règle LMD : semestre validé (moy ≥ 10) → tous les crédits ;
 * sinon UE validée (moy UE ≥ 10) → crédits de l'UE ;
 * sinon crédits des seuls modules ≥ 10.
 */
export const computeSemesterReport = (year, semester, modules) => {
  const exact = modules.map((m) => ({
    ...m,
    average: computeModuleAverage(m.controls) ?? 0,
    controls: m.controls.map((c) => ({ ...c, label: CONTROL_LABELS[c.type] })),
  }))
  const roundModule = (m) => ({ ...m, average: round2(m.average) })
  const average = round2(weightedAverage(exact) ?? 0)
  const semesterValidated = average >= PASS_MARK

  const ues = getSemester(year, semester).ues.map((u) => {
    const ueExact = exact.filter((m) => m.ue === u.code)
    const ueModules = ueExact.map(roundModule)
    const ueAverage = round2(weightedAverage(ueExact) ?? 0)
    const validated = ueAverage >= PASS_MARK
    let creditsEarned = 0
    if (u.credits != null) {
      if (semesterValidated || validated) creditsEarned = u.credits
      else creditsEarned = ueModules.reduce((s, m) => s + (m.average >= PASS_MARK ? m.credits ?? 0 : 0), 0)
    }
    return {
      code: u.code,
      type: u.type,
      coefficient: u.coefficient,
      credits: u.credits,
      creditsEarned,
      average: ueAverage,
      validated,
      modules: ueModules,
    }
  })

  const hasCredits = ues.every((u) => u.credits != null)
  return {
    average,
    semesterValidated,
    grades: exact.map(roundModule),
    ues,
    hasCredits,
    creditsEarned: hasCredits ? ues.reduce((s, u) => s + u.creditsEarned, 0) : 0,
    creditsTotal: hasCredits ? ues.reduce((s, u) => s + u.credits, 0) : 0,
  }
}

// ── Brouillon local (les notes ne quittent jamais l'appareil) ───────────────
//
// Format v2 : { v: 2, modules: { [code]: { custom, controls } } }
// `custom` indique que l'étudiant a changé les types ou les pondérations. Sinon, seules
// ses notes sont reprises : une correction des pondérations officielles s'applique donc
// aussi aux brouillons existants.
// v1 (ancien format) : { [code]: controls }. Il est converti à la lecture.
const DRAFT_VERSION = 2
const draftKey = (year, semester) => `esi-grade:draft:${year}-${semester}`

// Repli si le stockage est bloqué : les résultats restent accessibles pendant la visite.
const memoryDrafts = new Map()

const readDraft = (year, semester) => {
  const key = draftKey(year, semester)
  if (memoryDrafts.has(key)) return memoryDrafts.get(key)
  if (typeof window === "undefined") return null
  try {
    return JSON.parse(localStorage.getItem(key) || "null")
  } catch {
    return null
  }
}

export const clearDraft = (year, semester) => {
  const key = draftKey(year, semester)
  memoryDrafts.delete(key)
  try {
    localStorage.removeItem(key)
  } catch {
    /* stockage indisponible : on ignore */
  }
}

const sameWeights = (a, b) =>
  a.length === b.length && a.every((c, i) => c.type === b[i].type && Number(c.percent) === Number(b[i].percent))

/** N'enregistre que ce que l'étudiant a réellement changé. */
export const saveDraft = (year, semester, modules) => {
  const defaults = new Map(getModules(year, semester).map((m) => [m.code, m.defaultControls]))
  const changed = {}
  for (const m of modules) {
    const custom = !sameWeights(m.controls, defaults.get(m.code) ?? [])
    if (custom || m.controls.some((c) => c.value !== "")) {
      changed[m.code] = { custom, controls: m.controls.map(({ type, percent, value }) => ({ type, percent, value })) }
    }
  }
  if (Object.keys(changed).length === 0) {
    clearDraft(year, semester)
    return
  }
  const key = draftKey(year, semester)
  const draft = { v: DRAFT_VERSION, modules: changed }
  try {
    localStorage.setItem(key, JSON.stringify(draft))
    memoryDrafts.delete(key)
  } catch {
    memoryDrafts.set(key, draft)
  }
}

/** Contrôles enregistrés, nettoyés. null s'ils sont absents ou inexploitables. */
const cleanControls = (controls) => {
  if (!Array.isArray(controls) || controls.length === 0) return null
  const valid = controls.every((c) => {
    const percent = Number(c?.percent)
    return c && Object.hasOwn(CONTROL_LABELS, c.type) && Number.isFinite(percent) && percent >= 0 && percent <= 100
  })
  if (!valid) return null
  return controls.map((c) => ({ type: c.type, percent: Number(c.percent), value: c.value == null ? "" : String(c.value) }))
}

/** Reporte les notes sur les pondérations actuelles : la n-ième note d'un type va au n-ième contrôle de ce type. */
const applyValues = (defaults, saved) => {
  const pool = [...saved]
  return defaults.map((d) => {
    const i = pool.findIndex((c) => c.type === d.type)
    return { ...d, value: i === -1 ? "" : pool.splice(i, 1)[0].value }
  })
}

/** Modules du semestre avec les notes déjà saisies (ou vides). */
export const loadModules = (year, semester) => {
  const draft = readDraft(year, semester)
  const isV2 = draft?.v === DRAFT_VERSION
  return getModules(year, semester).map((m) => {
    const entry = isV2 ? draft.modules?.[m.code] : draft?.[m.code]
    const saved = cleanControls(isV2 ? entry?.controls : entry)
    if (!saved) return { ...m, controls: m.defaultControls }
    // En v1, un module sans aucune note n'a pas été touché : ses pondérations ne comptent pas.
    const custom = isV2 ? entry.custom === true : saved.some((c) => c.value !== "")
    return { ...m, controls: custom ? saved : applyValues(m.defaultControls, saved) }
  })
}
