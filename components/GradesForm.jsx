"use client"

import { useState, useCallback, useEffect, useMemo } from "react"
import Link from "next/link"
import { Info, RotateCcw, Plus, X, Check, ArrowRight } from "lucide-react"
import { getLevel, getModules, getSemester } from "@/lib/coursesData"
import {
  computeModuleAverage, sumPercent, isPercentComplete, formatPercent,
  isValidGrade, loadDraft, saveDraft, clearDraft,
} from "@/lib/grading"

// ─── Constants ─────────────────────────────────────────────────────────────────
const CONTROL_TYPES = [
  { key: "CI", label: "Contrôle Intermédiaire", abbr: "CI" },
  { key: "CC", label: "Contrôle Continu", abbr: "CC" },
  { key: "CF", label: "Contrôle Final", abbr: "CF" },
  { key: "TP", label: "Travaux Pratiques", abbr: "TP" },
  { key: "TD", label: "Travaux Dirigés", abbr: "TD" },
]
const MAX_CONTROLS = 6

const getTypeInfo = (key) => CONTROL_TYPES.find((t) => t.key === key) || CONTROL_TYPES[0]

// Couleurs propres à chaque type (CI, CC, CF, TP, TD), définies dans globals.css
const typeVars = (key) => {
  const k = key.toLowerCase()
  return { "--type-color": `var(--color-type-${k})`, "--type-bg": `var(--color-type-${k}-bg)`, "--type-text": `var(--color-type-${k}-text)` }
}

let nextControlId = 0
const withIds = (defs, code) => defs.map((d, i) => ({ ...d, id: `${code}-c${i}` }))

const buildInitialState = (year, semester) => {
  const modules = getModules(year, semester)
  const draft = loadDraft(year, semester)
  return modules.map((m) => {
    const saved = draft?.[m.code]
    const savedValid = Array.isArray(saved) && saved.length > 0 &&
      saved.every((c) => c && typeof c.type === "string" && Number.isFinite(Number(c.percent)))
    return {
      ...m,
      controls: withIds(savedValid ? saved : m.defaultControls, m.code),
    }
  })
}

const getStatus = (m) => {
  const total = sumPercent(m.controls)
  const percentOk = isPercentComplete(total)
  const filled = m.controls.filter((c) => c.value !== "").length
  const invalidGrade = m.controls.some((c) => c.value !== "" && !isValidGrade(c.value))
  const allFilled = filled === m.controls.length
  return { total, percentOk, invalidGrade, allFilled, filled, ready: percentOk && allFilled && !invalidGrade }
}

// ─── ControlCell ────────────────────────────────────────────────────────────────
// Desktop : petite carte (type · % · ×  /  note). Mobile : une seule ligne.
function ControlCell({ ctrl, moduleCode, moduleName, canDelete, onUpdate, onRemove }) {
  const info = getTypeInfo(ctrl.type)
  const invalid = ctrl.value !== "" && !isValidGrade(ctrl.value)
  const inputId = `grade-${moduleCode}-${ctrl.id}`

  return (
    <div className={`control-cell ${invalid ? "is-invalid" : ""}`} style={typeVars(ctrl.type)}>
      <select
        aria-label={`Type de contrôle (${moduleName})`}
        title={info.label}
        value={ctrl.type}
        onChange={(e) => onUpdate(ctrl.id, "type", e.target.value)}
        className="control-type-select"
      >
        {CONTROL_TYPES.map((t) => <option key={t.key} value={t.key}>{t.abbr}</option>)}
      </select>
      <label className="control-percent">
        <input
          type="number"
          min="0"
          max="100"
          inputMode="decimal"
          aria-label={`Pondération ${info.abbr} en pourcentage (${moduleName})`}
          value={ctrl.percent}
          onWheel={(e) => e.currentTarget.blur()}
          onChange={(e) => onUpdate(ctrl.id, "percent", Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
          className="control-percent-input"
        />
        <span aria-hidden="true">%</span>
      </label>
      <button
        type="button"
        onClick={() => onRemove(ctrl.id)}
        aria-label={`Supprimer ${info.label} pour ${moduleName}`}
        disabled={!canDelete}
        className="control-delete"
      >
        <X size={14} aria-hidden="true" />
      </button>
      <label htmlFor={inputId} className="sr-only">{info.label}, {moduleName}, note sur 20</label>
      <input
        id={inputId}
        type="number"
        min="0"
        max="20"
        step="0.25"
        inputMode="decimal"
        aria-invalid={invalid || undefined}
        value={ctrl.value}
        onWheel={(e) => e.currentTarget.blur()}
        onChange={(e) => onUpdate(ctrl.id, "value", e.target.value)}
        placeholder="Note /20"
        className="control-input"
      />
    </div>
  )
}

// ─── ModuleCard ─────────────────────────────────────────────────────────────────
function ModuleCard({ module, onChange }) {
  const { controls } = module
  const status = getStatus(module)

  const updateControl = useCallback((id, field, val) => {
    onChange(module.code, controls.map((c) => (c.id === id ? { ...c, [field]: val } : c)))
  }, [controls, module.code, onChange])

  const addControl = () => {
    if (controls.length >= MAX_CONTROLS) return
    onChange(module.code, [...controls, { id: `${module.code}-n${++nextControlId}`, type: "CC", percent: 0, value: "" }])
  }

  const removeControl = (id) => {
    if (controls.length <= 1) return
    onChange(module.code, controls.filter((c) => c.id !== id))
  }

  return (
    <article className={`module-card ${status.ready ? "complete" : ""}`} aria-labelledby={`module-${module.code}`}>
      <header className="module-header">
        <span className="module-code">{module.code}</span>
        <h3 className="module-name" id={`module-${module.code}`}>{module.name}</h3>
        <span className="module-meta">
          Coef {module.coefficient}{module.credits != null ? ` · ${module.credits} cr.` : ""}
        </span>
        {status.ready && (
          <span className="module-done" title="Module complet">
            <Check size={14} aria-hidden="true" /><span className="sr-only">Module complet</span>
          </span>
        )}
      </header>

      <div className="control-grid">
        {controls.map((ctrl) => (
          <ControlCell
            key={ctrl.id}
            ctrl={ctrl}
            moduleCode={module.code}
            moduleName={module.name}
            canDelete={controls.length > 1}
            onUpdate={updateControl}
            onRemove={removeControl}
          />
        ))}
        {controls.length < MAX_CONTROLS && (
          <button type="button" onClick={addControl} className="control-add">
            <Plus size={14} aria-hidden="true" /> Contrôle
          </button>
        )}
      </div>

      {(status.invalidGrade || !status.percentOk) && (
        <p className="field-error" role="alert">
          {status.invalidGrade && "Chaque note doit être comprise entre 0 et 20. "}
          {!status.percentOk && `Total des pondérations : ${formatPercent(status.total)} % (doit faire 100 %).`}
        </p>
      )}
    </article>
  )
}

// ─── GradesForm ─────────────────────────────────────────────────────────────────
export default function GradesForm({ year, semester, onSubmit }) {
  const level = getLevel(year)
  const semesterMeta = getSemester(year, semester)
  const [modulesState, setModulesState] = useState(() => buildInitialState(year, semester))

  // Sauvegarde automatique du brouillon
  useEffect(() => {
    if (modulesState.length === 0) return
    const draft = Object.fromEntries(
      modulesState.map((m) => [m.code, m.controls.map(({ type, percent, value }) => ({ type, percent, value }))])
    )
    saveDraft(year, semester, draft)
  }, [modulesState, year, semester])

  const handleControlsChange = useCallback((code, newControls) => {
    setModulesState((prev) => prev.map((m) => (m.code === code ? { ...m, controls: newControls } : m)))
  }, [])

  const handleReset = () => {
    if (!window.confirm("Effacer toutes les notes saisies pour ce semestre ?")) return
    clearDraft(year, semester)
    setModulesState(getModules(year, semester).map((m) => ({ ...m, controls: withIds(m.defaultControls, `${m.code}-r${++nextControlId}`) })))
  }

  const statuses = useMemo(() => modulesState.map(getStatus), [modulesState])
  const completedCount = statuses.filter((s) => s.ready).length
  const total = modulesState.length
  const isComplete = total > 0 && completedCount === total
  const progress = total > 0 ? (completedCount / total) * 100 : 0

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!isComplete) {
      // Saut direct (sans animation) vers le premier champ à compléter
      const firstIncomplete = modulesState[statuses.findIndex((s) => !s.ready)]
      const card = document.getElementById(`module-${firstIncomplete?.code}`)?.closest(".module-card")
      const field = card?.querySelector(".control-input[aria-invalid='true'], .control-input:placeholder-shown") ?? card?.querySelector("input")
      card?.scrollIntoView({ block: "center" })
      field?.focus({ preventScroll: true })
      return
    }
    onSubmit(modulesState.map((m) => ({
      code: m.code,
      name: m.name,
      ue: m.ue,
      coefficient: m.coefficient,
      credits: m.credits,
      average: computeModuleAverage(m.controls) ?? 0,
      controls: m.controls.map((c) => ({
        type: c.type,
        label: getTypeInfo(c.type).label,
        percent: Number(c.percent),
        value: parseFloat(c.value) || 0,
      })),
    })))
  }

  // ── État vide (niveau non disponible / paramètres invalides) ──
  if (!semesterMeta || total === 0) {
    return (
      <main className="page-container">
        <div className="error-state" role="alert">
          <h1>Programme indisponible</h1>
          <p>Les modules de ce niveau ne sont pas encore disponibles. Choisissez un autre niveau ou semestre.</p>
          <Link className="btn btn-primary" href="/semesters">Choisir un autre semestre</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="page-container">
      <form className="grades-form" onSubmit={handleSubmit} noValidate>
        <div className="page-header">
          <span className="badge badge-primary">Étape 2 sur 3</span>
          <h1>Saisissez vos <span className="accent">notes</span></h1>
          <p>
            {level?.code} · {semesterMeta.code} · {total} modules
            {semesterMeta.credits ? ` · ${semesterMeta.credits} crédits` : ""}
          </p>
        </div>

        {!semesterMeta.weightsVerified && (
          <div className="notice notice-info" role="note">
            <Info size={18} aria-hidden="true" />
            <p>
              Les pondérations proposées sont <strong>indicatives</strong>. Ajustez le type et le pourcentage
              de chaque contrôle selon la fiche de votre module.
            </p>
          </div>
        )}

        <div className="form-toolbar">
          <p className="legend-line">
            {CONTROL_TYPES.map((t) => (
              <span key={t.key} className="legend-type" style={typeVars(t.key)}>
                <strong>{t.abbr}</strong> {t.label}
              </span>
            ))}
          </p>
          <div className="form-toolbar-row">
            <span className="autosave-hint">Enregistrement automatique sur cet appareil</span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleReset}>
              <RotateCcw size={14} aria-hidden="true" /> Tout effacer
            </button>
          </div>
        </div>

        {semesterMeta.ues.map((u) => {
          const ueModules = modulesState.filter((m) => m.ue === u.code)
          return (
            <section key={u.code} className="ue-section" aria-labelledby={`ue-${u.code}`}>
              <header className="ue-header">
                <div className="ue-title">
                  <span className="ue-code">{u.code}</span>
                  <h2 id={`ue-${u.code}`}>UE {u.type}</h2>
                </div>
                <div className="ue-meta">
                  <span>Coef {u.coefficient}</span>
                  {u.credits != null && <span>{u.credits} crédits</span>}
                </div>
              </header>
              <div className="ue-modules">
                {ueModules.map((m) => (
                  <ModuleCard key={m.code} module={m} onChange={handleControlsChange} />
                ))}
              </div>
            </section>
          )
        })}

        {/* Barre d'action collante */}
        <div className="grades-sticky-bar">
          <div className="sticky-progress">
            <div className="sticky-progress-text">
              <span><strong>{completedCount}</strong> / {total} modules complétés</span>
              {isComplete && <span className="sticky-ready">Prêt — votre moyenne vous attend</span>}
            </div>
            <div
              className="progress-bar"
              role="progressbar"
              aria-label="Modules complétés"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={completedCount}
            >
              <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary sticky-submit" aria-disabled={!isComplete}>
            {isComplete ? (
              <>Voir mes résultats <ArrowRight size={18} aria-hidden="true" /></>
            ) : (
              <>Compléter le module suivant</>
            )}
          </button>
        </div>
      </form>
    </main>
  )
}
