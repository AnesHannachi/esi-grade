"use client"

import { useState, useCallback } from "react"
import { coursesData } from "@/lib/coursesData"

// ─── Constants ─────────────────────────────────────────────────────────────────
// Colors now defined in CSS variables (globals.css) for consistent theming
const CONTROL_TYPES = [
  { key: "CI", label: "Contrôle Intermédiaire", abbr: "CI", cssColor: "var(--color-type-ci)", cssBg: "var(--color-type-ci-bg)" },
  { key: "CC", label: "Contrôle Continu", abbr: "CC", cssColor: "var(--color-type-cc)", cssBg: "var(--color-type-cc-bg)" },
  { key: "CF", label: "Contrôle Final", abbr: "CF", cssColor: "var(--color-type-cf)", cssBg: "var(--color-type-cf-bg)" },
  { key: "TP", label: "Travaux Pratiques", abbr: "TP", cssColor: "var(--color-type-tp)", cssBg: "var(--color-type-tp-bg)" },
  { key: "TD", label: "Travaux Dirigés", abbr: "TD", cssColor: "var(--color-type-td)", cssBg: "var(--color-type-td-bg)" },
]

// Stable IDs keep the initial server and browser render identical.
const makeControls = (defs, moduleId) =>
  defs.map((d, index) => ({ ...d, id: `${moduleId}-control-${index}` }))
let nextControlId = 0
const getTypeInfo = (key) => CONTROL_TYPES.find((t) => t.key === key) || CONTROL_TYPES[0]

// ─── Helper ─────────────────────────────────────────────────────────────────────
const computeAverage = (controls) => {
  const totalPercent = controls.reduce((s, c) => s + c.percent, 0)
  if (totalPercent === 0) return null
  const weighted = controls.reduce((s, c) => s + (parseFloat(c.value) || 0) * c.percent, 0)
  return weighted / totalPercent
}

const getScoreColor = (score) => {
  if (score >= 16) return "var(--color-success)"
  if (score >= 14) return "var(--color-primary)"
  if (score >= 10) return "var(--color-warning)"
  return "var(--color-danger)"
}

// ─── PercentPill ────────────────────────────────────────────────────────────────
function PercentPill({ value, onChange, color }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
      <input
        type="number"
        min="0"
        max="100"
        aria-label="Pondération en pourcentage"
        value={value}
        onChange={(e) => onChange(Math.max(0, Math.min(100, Number(e.target.value))))}
        className="control-percent-input"
        style={{ borderColor: color + "55", color }}
      />
      <span className="control-percent-label" style={{ color }}>%</span>
    </div>
  )
}

// ─── TypeSelector ───────────────────────────────────────────────────────────────
function TypeSelector({ value, onChange }) {
  const info = getTypeInfo(value)
  return (
    <select
      aria-label={`Type de contrôle : ${info.label}`}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="control-type-select"
      style={{ borderColor: info.cssColor + "55", background: info.cssBg, color: info.cssColor }}
    >
      {CONTROL_TYPES.map((type) => <option key={type.key} value={type.key}>{type.abbr}</option>)}
    </select>
  )
}

// ─── ModuleCard ─────────────────────────────────────────────────────────────────
function ModuleCard({ module, idx, onChange }) {
  const { controls } = module
  const totalPercent = controls.reduce((s, c) => s + c.percent, 0)
  const percentOk = totalPercent === 100
  const allFilled = controls.every((c) => c.value !== "")
  const invalidGrade = controls.some((c) => c.value !== "" && (!Number.isFinite(Number(c.value)) || Number(c.value) < 0 || Number(c.value) > 20))
  const avg = computeAverage(controls)

  const updateControl = useCallback((id, field, val) => {
    onChange(module.id, controls.map((c) => c.id === id ? { ...c, [field]: val } : c))
  }, [controls, module.id, onChange])

  const addControl = () => {
    if (controls.length >= 6) return
    onChange(module.id, [...controls, { id: `${module.id}-control-new-${++nextControlId}`, type: "CI", percent: 0, value: "" }])
  }

  const removeControl = (id) => {
    if (controls.length <= 1) return
    onChange(module.id, controls.filter((c) => c.id !== id))
  }

  const isComplete = allFilled && percentOk && !invalidGrade

  return (
    <div
      className={`module-card ${isComplete ? "complete" : ""}`}
      style={{ animationDelay: `${idx * 0.04}s` }}
    >
      {/* Module header */}
      <div className="module-header">
        <div className="module-title">
          <div className={`module-number ${isComplete ? "complete" : ""}`}>
            {isComplete ? "✓" : `M${module.id}`}
          </div>
          <h3 className="module-name">{module.name}</h3>
        </div>

        <div className="module-badges">
          {/* Coefficient badge (read-only) */}
          <div className="module-coeff">
            <span>Coeff.</span>
            <strong>{module.coefficient}</strong>
          </div>

          {/* Percent indicator */}
          <div className={`module-percent ${percentOk ? "ok" : "error"}`}>
            Σ {totalPercent}%
            {!percentOk && <span> · À corriger</span>}
          </div>

          {/* Average badge */}
          {avg !== null && (
            <div className="module-average" style={{ borderColor: getScoreColor(avg), color: getScoreColor(avg) }}>
              Moy: {avg.toFixed(2)}/20
            </div>
          )}
        </div>
      </div>

      {/* Controls grid */}
      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "12px" }}>
        {controls.map((ctrl) => {
          const info = getTypeInfo(ctrl.type)
          return (
            <div
              key={ctrl.id}
              className="control-row"
            >
              {/* Left: type + percent */}
              <div className="control-type-group">
                <TypeSelector
                  value={ctrl.type}
                  onChange={(val) => updateControl(ctrl.id, "type", val)}
                />
                <PercentPill
                  value={ctrl.percent}
                  onChange={(val) => updateControl(ctrl.id, "percent", val)}
                  color={info.cssColor}
                />
              </div>

              {/* Middle: note input */}
              <div className="control-input-group">
                <label id={`control-label-${module.id}-${ctrl.id}`} htmlFor={`grade-${module.id}-${ctrl.id}`} className="control-label">
                  {info.label}
                </label>
                <input
                  id={`grade-${module.id}-${ctrl.id}`}
                  type="number"
                  min="0"
                  max="20"
                  step="0.25"
                  inputMode="decimal"
                  aria-label={`${info.label}, ${module.name}, note sur 20`}
                  aria-describedby={`grade-help-${module.id}-${ctrl.id}`}
                  value={ctrl.value}
                  onChange={(e) => updateControl(ctrl.id, "value", e.target.value)}
                  placeholder="0–20"
                  className="control-input"
                  style={{ borderColor: ctrl.value !== "" ? info.cssColor + "55" : undefined }}
                />
                <span id={`grade-help-${module.id}-${ctrl.id}`} className="sr-only">Saisissez une note entre 0 et 20.</span>
              </div>

              {/* Right: delete */}
              <button
                type="button"
                onClick={() => removeControl(ctrl.id)}
                aria-label={`Supprimer ${info.label} pour ${module.name}`}
                disabled={controls.length <= 1}
                className="control-delete"
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>
          )
        })}
      </div>

      {/* Add control button */}
      {controls.length < 6 && (
        <button
          type="button"
          onClick={addControl}
          className="module-add-control"
        >
          <span aria-hidden="true">+</span> Ajouter un contrôle
        </button>
      )}
    </div>
  )
}

// ─── GradesForm ─────────────────────────────────────────────────────────────────
export default function GradesForm({ year, semester, onSubmit }) {
  const modules = coursesData[Number(year)]?.[Number(semester)] || []

  const [modulesState, setModulesState] = useState(() =>
    modules.map((m) => ({
      id: m.id,
      name: m.name,
      coefficient: m.coefficient ?? 1,
      // Use each module's own defaultControls (see lib/coursesData.jsx)
      controls: makeControls(m.defaultControls || [
        { type: "CI", percent: 25, value: "" },
        { type: "CC", percent: 25, value: "" },
        { type: "CF", percent: 50, value: "" },
      ], m.id),
    }))
  )

  const handleControlsChange = useCallback((moduleId, newControls) => {
    setModulesState((prev) =>
      prev.map((m) => (m.id === moduleId ? { ...m, controls: newControls } : m))
    )
  }, [])

  // Validation
  const moduleStatuses = modulesState.map((m) => {
    const totalPercent = m.controls.reduce((s, c) => s + c.percent, 0)
    const allFilled = m.controls.every((c) => c.value !== "")
    const invalidGrade = m.controls.some((c) => c.value !== "" && (!Number.isFinite(Number(c.value)) || Number(c.value) < 0 || Number(c.value) > 20))
    return { percentOk: totalPercent === 100, allFilled, invalidGrade, ready: totalPercent === 100 && allFilled && !invalidGrade }
  })

  const completedCount = moduleStatuses.filter((s) => s.ready).length
  const isComplete = completedCount === modulesState.length
  const progress = modulesState.length > 0 ? (completedCount / modulesState.length) * 100 : 0

  const handleSubmit = () => {
    if (!isComplete) return
    const finalData = modulesState.map((m) => {
      const avg = computeAverage(m.controls) ?? 0
      return {
        name: m.name,
        coefficient: m.coefficient,
        controls: m.controls.map((c) => ({
          type: c.type,
          label: getTypeInfo(c.type).label,
          percent: c.percent,
          value: parseFloat(c.value) || 0,
        })),
        average: avg,
        // Legacy compat
        note1: { name: getTypeInfo(m.controls[0]?.type).label, value: parseFloat(m.controls[0]?.value) || 0, percent: m.controls[0]?.percent || 0 },
        note2: { name: getTypeInfo(m.controls[1]?.type).label, value: parseFloat(m.controls[1]?.value) || 0, percent: m.controls[1]?.percent || 0 },
      }
    })
    onSubmit(finalData)
  }

  return (
    <div className="page-container">
      <div className="grades-form">
        {/* Header */}
        <div className="page-header">
          <span className="badge badge-primary">Étape 2 sur 3</span>
          <h1>Saisir vos <span className="accent">notes</span></h1>
          <p>Année {year} · Semestre {semester} · {modules.length} modules</p>
        </div>

        {/* Legend */}
        <div className="legend-panel card">
          <p className="legend-title">Types de contrôles disponibles</p>
          <div className="legend-items">
            {CONTROL_TYPES.map((t) => (
              <span
                key={t.key}
                className="legend-item"
                style={{ borderColor: t.cssColor + "33", background: t.cssBg, color: t.cssColor }}
              >
                <strong>{t.abbr}</strong> – {t.label}
              </span>
            ))}
          </div>
        </div>

        {/* Progress bar */}
        <div className="progress-panel card">
          <div className="progress-header">
            <span className="progress-title">Progression</span>
            <span className="progress-count">
              {completedCount} / {modulesState.length} modules complétés
            </span>
          </div>
          <div className="progress-bar" role="progressbar" aria-label="Progression de la saisie des modules" aria-valuemin={0} aria-valuemax={modulesState.length} aria-valuenow={completedCount}>
            <div className="progress-bar-fill" style={{ width: `${progress}%`, background: isComplete ? "var(--color-primary)" : undefined }} />
          </div>
          {/* Per-module status dots */}
          <div className="progress-dots">
            {moduleStatuses.map((s, i) => (
              <div
                key={i}
                title={modulesState[i].name}
                className={`progress-dot ${s.ready ? "success" : s.percentOk ? "warning" : "danger"}`}
              />
            ))}
          </div>
        </div>

        {/* Modules */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "24px" }}>
          {modulesState.map((m, idx) => (
            <ModuleCard key={m.id} module={m} idx={idx} onChange={handleControlsChange} />
          ))}
          {moduleStatuses.some((status) => status.invalidGrade) && (
            <p className="feedback-message feedback-error" role="alert">Chaque note doit être comprise entre 0 et 20.</p>
          )}
          {moduleStatuses.some((status) => !status.percentOk) && (
            <p className="feedback-message feedback-warning" role="status">Le total des pondérations doit être égal à 100 % pour chaque module.</p>
          )}
        </div>

        {/* Submit */}
        <div>
          <button
            onClick={handleSubmit}
            disabled={!isComplete}
            className="btn btn-primary btn-lg submit-button"
          >
            {isComplete ? (
              <>
                <span>Voir mon tableau de résultats</span>
                <span aria-hidden="true">→</span>
              </>
            ) : (
              <span>
                Complétez toutes les notes pour continuer ({completedCount}/{modulesState.length})
                {moduleStatuses.some((s) => !s.percentOk) && " · Vérifiez que Σ% = 100 pour chaque module"}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}