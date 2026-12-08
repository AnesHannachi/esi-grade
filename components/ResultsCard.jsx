"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { exportToExcel, exportToPDF } from "@/lib/exportUtils"
import { FileSpreadsheet, FileText, ArrowLeft, RotateCcw, Home } from "lucide-react"

/* ── helpers ── */
const getScoreColor = (s) => {
  if (s >= 16) return "var(--color-success)"
  if (s >= 14) return "var(--color-primary)"
  if (s >= 10) return "var(--color-warning)"
  return "var(--color-danger)"
}

const getScoreLabel = (s) => s >= 16 ? "Excellent" : s >= 14 ? "Très bien" : s >= 10 ? "Passable" : "Insuffisant"

const getScoreBg = (s) => {
  if (s >= 16) return "var(--color-success-light)"
  if (s >= 14) return "var(--color-primary-light)"
  if (s >= 10) return "var(--color-warning-light)"
  return "var(--color-danger-light)"
}

const getScoreBorder = (s) => {
  if (s >= 16) return "var(--color-success)"
  if (s >= 14) return "var(--color-primary)"
  if (s >= 10) return "var(--color-warning)"
  return "var(--color-danger)"
}

/* SVG donut ring */
function DonutRing({ value, max = 20, size = 160, color }) {
  const r = 54
  const circ = 2 * Math.PI * r
  const pct = Math.min(value / max, 1)
  const dash = circ * (1 - pct)
  const [offset, setOffset] = useState(circ)

  useEffect(() => {
    const t = setTimeout(() => setOffset(dash), 120)
    return () => clearTimeout(t)
  }, [dash])

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={`Moyenne générale : ${Number(value).toFixed(2)} sur ${max}`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--color-bg-subtle)" strokeWidth="10" />
      <circle cx="60" cy="60" r={r} fill="none"
        stroke={color} strokeWidth="10" strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={offset}
        style={{ transform: "rotate(-90deg)", transformOrigin: "60px 60px", transition: "stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)" }}
      />
      <text x="60" y="56" textAnchor="middle" fill="var(--color-text)" fontSize="20" fontWeight="800" fontFamily="system-ui,sans-serif">
        {value}
      </text>
      <text x="60" y="72" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9" fontFamily="system-ui,sans-serif">
        / 20
      </text>
    </svg>
  )
}

/* Horizontal bar for grade distribution */
function HBar({ label, count, total, color, delay = 0 }) {
  const pct = total > 0 ? (count / total) * 100 : 0
  const [w, setW] = useState(0)
  useEffect(() => { const t = setTimeout(() => setW(pct), 200 + delay); return () => clearTimeout(t) }, [pct, delay])
  return (
    <div className="distribution-item">
      <div className="distribution-label">{label}</div>
      <div className="distribution-bar" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={Math.max(total, 1)} aria-valuenow={count}>
        <div className="distribution-bar-fill" style={{ width: `${w}%`, background: color }} />
      </div>
      <div className="distribution-count">{count}</div>
    </div>
  )
}

/* Vertical bar chart for per-module averages */
function BarChart({ grades }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => { const t = setTimeout(() => setMounted(true), 300); return () => clearTimeout(t) }, [])

  if (!grades || grades.length === 0) return null
  const maxH = 100

  return (
    <div role="img" aria-label={`Notes par module : ${grades.map((grade) => `${grade.name}, ${Number(grade.average).toFixed(2)} sur 20`).join(" ; ")}`} style={{ display: "flex", alignItems: "flex-end", gap: "8px", height: `${maxH + 28}px`, padding: "0 4px" }}>
      {grades.map((g, i) => {
        const pct = g.average / 20
        const barH = mounted ? Math.max(pct * maxH, 6) : 0
        const color = getScoreColor(g.average)
        const short = g.name.split(" ").map(w => w[0]).join("").slice(0, 3).toUpperCase()
        return (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", justifyContent: "flex-end", height: "100%" }}>
            <div style={{ fontSize: "0.65rem", fontWeight: 700, color, marginBottom: "2px" }}>{g.average.toFixed(1)}</div>
            <div
              style={{
                width: "100%", borderRadius: "6px 6px 2px 2px",
                height: `${barH}px`,
                background: color,
                transition: `height 0.9s ${i * 80}ms cubic-bezier(0.4,0,0.2,1)`,
                position: "relative", overflow: "hidden",
              }}
            >
            </div>
            <div style={{ fontSize: "0.6rem", color: "var(--color-text-muted)", textAlign: "center", fontWeight: 600, marginTop: "2px" }}>{short}</div>
          </div>
        )
      })}
    </div>
  )
}

/* Radar polygon chart */
function RadarChart({ grades, size = 180 }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => { const t = setTimeout(() => setMounted(true), 400); return () => clearTimeout(t) }, [])

  if (!grades || grades.length < 3) return null
  const n = grades.length
  const cx = size / 2
  const cy = size / 2
  const maxR = size / 2 - 20
  const levels = [0.25, 0.5, 0.75, 1]

  const angleOf = (i) => (2 * Math.PI * i) / n - Math.PI / 2
  const point = (r, i) => {
    const a = angleOf(i)
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }
  }

  const levelPolygon = (ratio) =>
    grades.map((_, i) => { const p = point(maxR * ratio, i); return `${p.x},${p.y}` }).join(" ")

  const dataPolygon = () =>
    grades.map((g, i) => {
      const r = mounted ? (Math.min(g.average, 20) / 20) * maxR : 0
      const p = point(r, i)
      return `${p.x},${p.y}`
    }).join(" ")

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Profil académique : ${grades.map((grade) => `${grade.name}, ${Number(grade.average).toFixed(2)} sur 20`).join(" ; ")}`} style={{ overflow: "visible" }}>
      {levels.map((lv, li) => (
        <polygon key={li} points={levelPolygon(lv)}
          fill="none" stroke="var(--color-border)" strokeWidth="1" />
      ))}
      {grades.map((_, i) => {
        const p = point(maxR, i)
        return <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="var(--color-border)" strokeWidth="1" />
      })}
      <polygon points={dataPolygon()}
        fill="var(--color-primary-light)" stroke="var(--color-primary)" strokeWidth="2" strokeLinejoin="round"
        style={{ transition: "all 1.1s cubic-bezier(0.4,0,0.2,1)" }}
      />
      {grades.map((g, i) => {
        const r = mounted ? (Math.min(g.average, 20) / 20) * maxR : 0
        const p = point(r, i)
        return (
          <circle key={i} cx={p.x} cy={p.y} r="4"
            fill="var(--color-primary)" stroke="var(--color-bg)" strokeWidth="2"
            style={{ transition: `all 1.1s ${i * 60}ms cubic-bezier(0.4,0,0.2,1)` }}
          />
        )
      })}
      {grades.map((g, i) => {
        const p = point(maxR + 14, i)
        const short = g.name.split(" ").slice(0, 1).join("").slice(0, 8)
        return (
          <text key={i} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle"
            fill="var(--color-text-secondary)" fontSize="8.5" fontFamily="system-ui,sans-serif" fontWeight="600">
            {short}
          </text>
        )
      })}
    </svg>
  )
}

/* ══════════════════════════════════════════ MAIN COMPONENT ══════════════════════════════════════════ */
export default function ResultsCard({ year, semester, grades, average }) {
  const router = useRouter()
  const avg = Number(average) || 0
  const color = getScoreColor(avg)
  const label = getScoreLabel(avg)
  const bgColor = getScoreBg(avg)
  const borderColor = getScoreBorder(avg)

  const [exporting, setExporting] = useState(null)
  const [exportDone, setExportDone] = useState(null)
  const [exportError, setExportError] = useState(null)
  const exportStatus = exporting
    ? `Export ${exporting === "excel" ? "Excel" : "PDF"} en cours.`
    : exportDone
      ? `Export ${exportDone === "excel" ? "Excel" : "PDF"} terminé.`
      : ""

  const handleExport = async (type) => {
    setExporting(type)
    setExportError(null)
    try {
      const payload = { year, semester, grades, average }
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

  /* derived stats */
  const best = grades.length ? grades.reduce((b, g) => g.average > b.average ? g : b, grades[0]) : null
  const worst = grades.length ? grades.reduce((b, g) => g.average < b.average ? g : b, grades[0]) : null
  const above10 = grades.filter(g => g.average >= 10).length
  const below10 = grades.filter(g => g.average < 10).length

  /* grade distribution buckets */
  const dist = [
    { label: "≥ 16 (Exc.)", count: grades.filter(g => g.average >= 16).length, color: "var(--color-success)" },
    { label: "14–15 (TB)", count: grades.filter(g => g.average >= 14 && g.average < 16).length, color: "var(--color-primary)" },
    { label: "12–13 (Bien)", count: grades.filter(g => g.average >= 12 && g.average < 14).length, color: "var(--color-info)" },
    { label: "10–11 (Pass)", count: grades.filter(g => g.average >= 10 && g.average < 12).length, color: "var(--color-warning)" },
    { label: "< 10 (Insuf)", count: grades.filter(g => g.average < 10).length, color: "var(--color-danger)" },
  ]

  return (
    <div className="page-container">
      <div className="page-content">
        {/* ── Hero banner ── */}
        <div className="page-header">
          <span className="badge badge-primary">Résultats finaux</span>
          <h1>Votre <span className="accent">tableau de bord</span></h1>
          <p>Année {year} · Semestre {semester} · {grades.length} modules</p>
        </div>

        {/* ── Top row: big score card + stat chips ── */}
        <div className="results-top-grid">
          {/* Score card */}
          <div className="card-strong results-card-score">
            <DonutRing value={avg} color={color} size={160} />
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "0.9375rem", fontWeight: 600, color: "var(--color-text-secondary)", marginBottom: "6px" }}>Moyenne Générale</div>
              <div
                style={{
                  display: "inline-flex", alignItems: "center", gap: "6px",
                  background: bgColor, border: `1px solid ${borderColor}55`,
                  color: color, borderRadius: "9999px", padding: "6px 16px",
                  fontSize: "0.875rem", fontWeight: 700,
                }}
              >
                {label}
              </div>
            </div>
          </div>

          {/* Stat chips grid */}
          <div className="results-stats-grid">
            <div className="stat-chip">
              <div className="stat-chip-value" style={{ color: "var(--color-primary)" }}>
                {best ? best.average.toFixed(2) : "–"}
              </div>
              <div className="stat-chip-label">Meilleure note</div>
              <div className="stat-chip-sublabel">{best?.name ?? ""}</div>
            </div>
            <div className="stat-chip">
              <div className="stat-chip-value" style={{ color: "var(--color-danger)" }}>
                {worst ? worst.average.toFixed(2) : "–"}
              </div>
              <div className="stat-chip-label">Note la plus basse</div>
              <div className="stat-chip-sublabel">{worst?.name ?? ""}</div>
            </div>
            <div className="stat-chip">
              <div className="stat-chip-value" style={{ color: "var(--color-success)" }}>{above10}</div>
              <div className="stat-chip-label">Modules validés (≥10)</div>
            </div>
            <div className="stat-chip">
              <div className="stat-chip-value" style={{ color: "var(--color-danger)" }}>{below10}</div>
              <div className="stat-chip-label">Modules non validés</div>
            </div>
          </div>
        </div>

        {/* ── Middle row: Bar chart + Radar ── */}
        <div className="results-two-column-grid">
          {/* Bar chart */}
          <div className="card chart-card">
            <div className="chart-card-header">
              <span className="section-marker" aria-hidden="true" />
              <h3>Notes par module</h3>
            </div>
            <BarChart grades={grades} />
          </div>

          {/* Radar chart */}
          <div className="card chart-card" style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div className="chart-card-header" style={{ width: "100%" }}>
              <span className="section-marker" aria-hidden="true" />
              <h3>Profil académique</h3>
            </div>
            <RadarChart grades={grades} size={200} />
          </div>
        </div>

        {/* ── Bottom row: Distribution + Module details ── */}
        <div className="results-two-column-grid">
          {/* Distribution */}
          <div className="card">
            <div className="chart-card-header">
              <span className="section-marker" aria-hidden="true" />
              <h3>Distribution des notes</h3>
            </div>
            <div className="distribution-list">
              {dist.map((d, i) => (
                <HBar key={i} label={d.label} count={d.count} total={grades.length} color={d.color} delay={i * 100} />
              ))}
            </div>
          </div>

          {/* Module detail list */}
          <div className="card">
            <div className="chart-card-header">
              <span className="section-marker" aria-hidden="true" />
              <h3>Détail par module</h3>
            </div>
            <div className="module-detail-list">
              {grades.map((g, i) => {
                const c = getScoreColor(g.average)
                const pct = (g.average / 20) * 100
                return (
                  <div key={i} className="module-detail-item">
                    <div className="module-detail-dot" style={{ background: c }} />
                    <div className="module-detail-info">
                      <div className="module-detail-header">
                        <div className="module-detail-name">{g.name}</div>
                        {g.coefficient && (
                          <span className="module-detail-coeff">×{g.coefficient}</span>
                        )}
                        <span className="module-detail-grade" style={{ color: c }}>{g.average.toFixed(2)}</span>
                      </div>
                      <div className="module-detail-track">
                        <div className="module-detail-track-fill" style={{ width: `${pct}%`, background: c }} />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* ── Actions ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Export panel */}
          <div className="card export-panel">
            <div className="export-panel-header">
              <span className="section-marker" aria-hidden="true" />
              <h3>Exporter les résultats</h3>
            </div>
            {exportError && <p className="feedback-message feedback-error" role="alert">{exportError}</p>}
            <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{exportStatus}</p>
            <div className="export-buttons">
              {/* Excel button */}
              <button
                onClick={() => handleExport("excel")}
                disabled={!!exporting}
                className="export-btn"
              >
                <span className="export-btn-title" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <FileSpreadsheet style={{ width: 18, height: 18 }} aria-hidden="true" />
                  {exporting === "excel" ? "Export Excel en cours…" : exportDone === "excel" ? "Fichier téléchargé" : "Exporter en Excel"}
                </span>
                {(!exporting || exportDone === "excel") && !exporting && (
                  <span className="export-btn-desc">Format .xlsx · 3 feuilles détaillées</span>
                )}
              </button>

              {/* PDF button */}
              <button
                onClick={() => handleExport("pdf")}
                disabled={!!exporting}
                className="export-btn"
              >
                <span className="export-btn-title" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <FileText style={{ width: 18, height: 18 }} aria-hidden="true" />
                  {exporting === "pdf" ? "Génération du PDF en cours…" : exportDone === "pdf" ? "Fichier téléchargé" : "Exporter en PDF"}
                </span>
                {(!exporting || exportDone === "pdf") && !exporting && (
                  <span className="export-btn-desc">Format A4 · Mise en page soignée</span>
                )}
              </button>
            </div>
          </div>

          {/* Navigation buttons */}
          <div className="navigation-buttons">
            <button onClick={() => router.push("/semesters")} className="btn btn-secondary" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <ArrowLeft style={{ width: 18, height: 18 }} aria-hidden="true" />
              Retour aux semestres
            </button>
            <button onClick={() => router.push("/grades")} className="btn btn-secondary" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <RotateCcw style={{ width: 18, height: 18 }} aria-hidden="true" />
              Nouveau calcul
            </button>
            <button onClick={() => router.push("/")} className="btn btn-primary" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Home style={{ width: 18, height: 18 }} aria-hidden="true" />
              Accueil
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}