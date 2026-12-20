"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { exportToExcel, exportToPDF } from "@/lib/exportUtils"
import { getPeriodLabel } from "@/lib/coursesData"
import { computeSemesterReport, getMention, getScoreColor, getScoreBg, getScoreText, PASS_MARK } from "@/lib/grading"
import { FileSpreadsheet, FileText, PencilLine, LayoutGrid, Home, CheckCircle2, AlertTriangle } from "lucide-react"

/** Passe à true peu après le montage : déclenche les animations du tableau de bord. */
function useMounted(delay = 120) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), delay)
    return () => clearTimeout(t)
  }, [delay])
  return mounted
}

const shortLabel = (g) => g.code || g.name.split(" ").map((w) => w[0]).join("").slice(0, 4).toUpperCase()

/* SVG donut ring */
function DonutRing({ value, max = 20, color }) {
  const r = 54
  const circ = 2 * Math.PI * r
  const mounted = useMounted(120)
  const offset = mounted ? circ * (1 - Math.min(value / max, 1)) : circ

  return (
    <svg className="donut-ring" viewBox="0 0 120 120" role="img" aria-label={`Moyenne générale : ${value.toFixed(2)} sur ${max}`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--color-bg-subtle)" strokeWidth="10" />
      <circle cx="60" cy="60" r={r} fill="none"
        stroke={color} strokeWidth="10" strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={offset}
        style={{ transform: "rotate(-90deg)", transformOrigin: "60px 60px", transition: "stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)" }}
      />
      <text x="60" y="58" textAnchor="middle" fill="var(--color-text)" fontSize="22" fontWeight="800">{value.toFixed(2)}</text>
      <text x="60" y="75" textAnchor="middle" fill="var(--color-text-muted)" fontSize="10">/ 20</text>
    </svg>
  )
}

/* Vertical bar chart */
function BarChart({ grades }) {
  const mounted = useMounted(200)
  const maxH = 140

  return (
    <div className="bar-chart-scroll">
      <div
        className="bar-chart"
        role="img"
        aria-label={`Notes par module : ${grades.map((g) => `${g.name}, ${g.average.toFixed(2)} sur 20`).join(" ; ")}`}
        style={{ height: `${maxH + 40}px`, minWidth: `${grades.length * 40}px` }}
      >
        <div className="bar-chart-threshold" style={{ bottom: `${24 + (PASS_MARK / 20) * maxH}px` }} aria-hidden="true">
          <span>10</span>
        </div>
        {grades.map((g, i) => {
          const color = getScoreColor(g.average)
          return (
            <div key={i} className="bar-chart-col" title={`${g.name} — ${g.average.toFixed(2)}/20`}>
              <span className="bar-chart-value" style={{ color }}>{g.average.toFixed(1)}</span>
              <div
                className="bar-chart-bar"
                style={{
                  height: `${mounted ? Math.max((g.average / 20) * maxH, 4) : 0}px`,
                  background: color,
                  transition: `height 0.9s ${i * 60}ms cubic-bezier(0.4,0,0.2,1)`,
                }}
              />
              <span className="bar-chart-label">{shortLabel(g)}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* Radar chart */
function RadarChart({ grades, size = 240 }) {
  const mounted = useMounted(300)
  if (grades.length < 3) return <p className="chart-empty">Au moins 3 modules sont nécessaires.</p>
  const n = grades.length
  const c = size / 2
  const maxR = size / 2 - 28

  const point = (r, i) => {
    const a = (2 * Math.PI * i) / n - Math.PI / 2
    return { x: c + r * Math.cos(a), y: c + r * Math.sin(a) }
  }
  const polygon = (radiusOf) => grades.map((g, i) => { const p = point(radiusOf(g), i); return `${p.x},${p.y}` }).join(" ")

  return (
    <svg className="radar-chart" viewBox={`0 0 ${size} ${size}`} role="img"
      aria-label={`Profil académique : ${grades.map((g) => `${g.name}, ${g.average.toFixed(2)} sur 20`).join(" ; ")}`}>
      {[0.25, 0.5, 0.75, 1].map((lv) => (
        <polygon key={lv} points={polygon(() => maxR * lv)} fill="none"
          stroke={lv === 0.5 ? "var(--color-border-strong)" : "var(--color-border)"} strokeWidth="1"
          strokeDasharray={lv === 0.5 ? "3 3" : undefined} />
      ))}
      {grades.map((_, i) => {
        const p = point(maxR, i)
        return <line key={i} x1={c} y1={c} x2={p.x} y2={p.y} stroke="var(--color-border)" strokeWidth="1" />
      })}
      <polygon
        points={polygon((g) => (Math.min(g.average, 20) / 20) * maxR)}
        fill="var(--color-primary-light)" stroke="var(--color-primary)" strokeWidth="2" strokeLinejoin="round"
        style={{
          transform: `scale(${mounted ? 1 : 0})`,
          transformOrigin: `${c}px ${c}px`,
          transition: "transform 1s cubic-bezier(0.4,0,0.2,1)",
        }}
      />
      {grades.map((g, i) => {
        const p = point(maxR + 16, i)
        return (
          <text key={i} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle"
            fill="var(--color-text-secondary)" fontSize="10" fontWeight="600">
            {shortLabel(g)}
          </text>
        )
      })}
    </svg>
  )
}

/* ══════════════════════════════════════════ MAIN COMPONENT ══════════════════════════════════════════ */
export default function ResultsCard({ year, semester, grades }) {
  const report = computeSemesterReport(year, semester, grades)
  const avg = report.average
  const period = getPeriodLabel(year, semester)
  const mounted = useMounted(250)

  const [exporting, setExporting] = useState(null)
  const [exportDone, setExportDone] = useState(null)
  const [exportError, setExportError] = useState(null)

  const handleExport = async (type) => {
    setExporting(type)
    setExportError(null)
    try {
      const payload = { year, semester, grades, average: avg, report, period }
      if (type === "excel") await exportToExcel(payload)
      else await exportToPDF(payload)
      setExportDone(type)
      setTimeout(() => setExportDone(null), 2500)
    } catch (err) {
      console.error("Export error:", err)
      setExportError(`L'export ${type === "excel" ? "Excel" : "PDF"} a échoué. Réessayez.`)
    } finally {
      setExporting(null)
    }
  }

  const best = grades.reduce((b, g) => (g.average > b.average ? g : b), grades[0])
  const worst = grades.reduce((b, g) => (g.average < b.average ? g : b), grades[0])
  const passed = grades.filter((g) => g.average >= PASS_MARK).length

  const dist = [
    { label: "≥ 16 · Excellent", count: grades.filter((g) => g.average >= 16).length, color: "var(--color-success)" },
    { label: "14–16 · Très bien", count: grades.filter((g) => g.average >= 14 && g.average < 16).length, color: "var(--color-primary)" },
    { label: "12–14 · Bien", count: grades.filter((g) => g.average >= 12 && g.average < 14).length, color: "var(--color-info)" },
    { label: "10–12 · Passable", count: grades.filter((g) => g.average >= 10 && g.average < 12).length, color: "var(--color-warning)" },
    { label: "< 10 · Insuffisant", count: grades.filter((g) => g.average < 10).length, color: "var(--color-danger)" },
  ]

  const exportLabel = (type, idle) =>
    exporting === type ? "Export en cours…" : exportDone === type ? "Fichier téléchargé ✓" : idle

  return (
    <main className="page-container results-view">
      <div className="page-content">
        <div className="page-header">
          <span className="badge badge-primary">Étape 3 sur 3</span>
          <h1>Vos <span className="accent">résultats</span></h1>
          <p>{period} · {grades.length} modules</p>
        </div>

        {/* ── Synthèse ── */}
        <section className="results-top-grid" aria-label="Synthèse du semestre">
          <div className="card-strong results-card-score">
            <DonutRing value={avg} color={getScoreColor(avg)} />
            <div className="results-score-meta">
              <span className="results-score-title">Moyenne générale</span>
              <span className="pill" style={{ background: getScoreBg(avg), color: getScoreText(avg), borderColor: getScoreColor(avg) }}>
                {getMention(avg)}
              </span>
              <span className={`decision ${report.semesterValidated ? "is-ok" : "is-ko"}`}>
                {report.semesterValidated
                  ? <><CheckCircle2 size={16} aria-hidden="true" /> Semestre validé</>
                  : <><AlertTriangle size={16} aria-hidden="true" /> Semestre non validé</>}
              </span>
            </div>
          </div>

          <div className="results-stats-grid">
            {report.hasCredits && (
              <div className="stat-chip stat-chip-wide">
                <div className="stat-chip-value">
                  {report.creditsEarned}<small>/{report.creditsTotal}</small>
                </div>
                <div className="stat-chip-label">Crédits acquis (estimation)</div>
                <div className="credits-track" aria-hidden="true">
                  <div style={{ width: mounted ? `${(report.creditsEarned / report.creditsTotal) * 100}%` : 0 }} />
                </div>
              </div>
            )}
            <div className="stat-chip">
              <div className="stat-chip-value" style={{ color: "var(--color-success-text)" }}>{best.average.toFixed(2)}</div>
              <div className="stat-chip-label">Meilleure note</div>
              <div className="stat-chip-sublabel" title={best.name}>{best.code ?? best.name}</div>
            </div>
            <div className="stat-chip">
              <div className="stat-chip-value" style={{ color: "var(--color-danger-text)" }}>{worst.average.toFixed(2)}</div>
              <div className="stat-chip-label">Note la plus basse</div>
              <div className="stat-chip-sublabel" title={worst.name}>{worst.code ?? worst.name}</div>
            </div>
            <div className="stat-chip">
              <div className="stat-chip-value">{passed}<small>/{grades.length}</small></div>
              <div className="stat-chip-label">Modules ≥ 10</div>
            </div>
            <div className="stat-chip">
              <div className="stat-chip-value">{report.ues.filter((u) => u.validated).length}<small>/{report.ues.length || "–"}</small></div>
              <div className="stat-chip-label">UE validées</div>
            </div>
          </div>
        </section>

        {/* ── Unités d'enseignement ── */}
        {report.ues.length > 0 && (
          <section className="card section-card" aria-labelledby="ue-results-heading">
            <div className="chart-card-header">
              <h2 id="ue-results-heading">Unités d&apos;enseignement</h2>
            </div>
            <ul className="ue-result-list">
              {report.ues.map((u) => (
                <li key={u.code} className="ue-result">
                  <div className="ue-result-head">
                    <div className="ue-result-title">
                      <span className="ue-code">{u.code}</span>
                      <span className="ue-result-type">{u.type}</span>
                    </div>
                    <div className="ue-result-figures">
                      <span className="ue-result-meta">Coef {u.coefficient}</span>
                      {u.credits != null && (
                        <span className="ue-result-meta">{u.creditsEarned}/{u.credits} cr.</span>
                      )}
                      <strong style={{ color: getScoreColor(u.average) }}>{u.average.toFixed(2)}</strong>
                    </div>
                  </div>
                  <ul className="ue-result-modules">
                    {u.modules.map((m) => (
                      <li key={m.code ?? m.name}>
                        <span className="ue-result-module-code">{m.code}</span>
                        <span className="ue-result-module-name">{m.name}</span>
                        <span className="ue-result-module-coef">×{m.coefficient}</span>
                        <span className="ue-result-module-grade" style={{ color: getScoreColor(m.average) }}>
                          {m.average.toFixed(2)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            {report.hasCredits && (
              <p className="section-footnote">
                Crédits estimés selon la règle LMD : semestre validé → tous les crédits ; sinon crédits des UE validées
                et des modules ≥ 10. Seule la délibération officielle fait foi.
              </p>
            )}
          </section>
        )}

        {/* ── Graphiques ── */}
        <div className="results-two-column-grid">
          <section className="card chart-card" aria-labelledby="bar-heading">
            <div className="chart-card-header">
              <h2 id="bar-heading">Notes par module</h2>
            </div>
            <BarChart grades={grades} />
          </section>

          <section className="card chart-card" aria-labelledby="radar-heading">
            <div className="chart-card-header">
              <h2 id="radar-heading">Profil académique</h2>
            </div>
            <div className="radar-wrap"><RadarChart grades={grades} /></div>
          </section>
        </div>

        <section className="card chart-card" aria-labelledby="dist-heading">
          <div className="chart-card-header">
            <h2 id="dist-heading">Distribution des notes</h2>
          </div>
          <div className="distribution-list">
            {dist.map((d) => (
              <div key={d.label} className="distribution-item">
                <div className="distribution-label">{d.label}</div>
                <div className="distribution-bar" role="meter" aria-label={d.label} aria-valuemin={0} aria-valuemax={grades.length} aria-valuenow={d.count}>
                  <div className="distribution-bar-fill" style={{ width: mounted ? `${(d.count / grades.length) * 100}%` : 0, background: d.color }} />
                </div>
                <div className="distribution-count">{d.count}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Export ── */}
        <section className="card export-panel" aria-labelledby="export-heading">
          <div className="chart-card-header">
            <h2 id="export-heading">Exporter les résultats</h2>
          </div>
          {exportError && <p className="feedback-message feedback-error" role="alert">{exportError}</p>}
          <p className="sr-only" role="status" aria-live="polite">
            {exporting ? "Export en cours." : exportDone ? "Export terminé." : ""}
          </p>
          <div className="export-buttons">
            <button onClick={() => handleExport("excel")} disabled={!!exporting} className="export-btn">
              <FileSpreadsheet size={22} aria-hidden="true" />
              <span className="export-btn-text">
                <span className="export-btn-title">{exportLabel("excel", "Exporter en Excel")}</span>
                <span className="export-btn-desc">.xlsx · résumé, UE et détail</span>
              </span>
            </button>
            <button onClick={() => handleExport("pdf")} disabled={!!exporting} className="export-btn">
              <FileText size={22} aria-hidden="true" />
              <span className="export-btn-text">
                <span className="export-btn-title">{exportLabel("pdf", "Exporter en PDF")}</span>
                <span className="export-btn-desc">A4 · relevé prêt à imprimer</span>
              </span>
            </button>
          </div>
        </section>

        <nav className="navigation-buttons" aria-label="Actions">
          <Link href={`/grades?year=${year}&semester=${semester}`} className="btn btn-secondary">
            <PencilLine size={18} aria-hidden="true" /> Modifier mes notes
          </Link>
          <Link href="/semesters" className="btn btn-secondary">
            <LayoutGrid size={18} aria-hidden="true" /> Autre semestre
          </Link>
          <Link href="/" className="btn btn-primary">
            <Home size={18} aria-hidden="true" /> Accueil
          </Link>
        </nav>
      </div>
    </main>
  )
}
