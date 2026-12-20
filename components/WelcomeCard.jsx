import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { getCatalogStats, levels } from "@/lib/coursesData"

const features = [
  {
    number: "01",
    title: "Choisissez votre niveau",
    desc: "1CP, 2CP ou 1CS, puis le semestre concerné.",
  },
  {
    number: "02",
    title: "Saisissez vos notes",
    desc: "CI, CC, CF, TP… organisés par UE, avec sauvegarde automatique.",
  },
  {
    number: "03",
    title: "Analysez vos résultats",
    desc: "Moyenne, UE validées, crédits estimés et export PDF / Excel.",
  },
]

export default function WelcomeCard() {
  const stats = getCatalogStats()
  const codes = levels.filter((l) => l.available).map((l) => l.code).join(" · ")

  return (
    <main className="welcome-page">
      <div className="welcome-content">
        <div className="welcome-badge">
          <span className="badge badge-primary">École nationale Supérieure d&apos;Informatique</span>
        </div>

        <h1 className="welcome-title">
          Calculez votre moyenne <span className="accent">en quelques minutes</span>
        </h1>

        <p className="welcome-subtitle">
          <strong>ESI-Grade</strong> calcule vos moyennes par module, par UE et par semestre selon le
          programme officiel ({codes}).
        </p>

        <div className="welcome-cta">
          <Link href="/semesters" className="btn btn-primary btn-lg">
            Commencer le calcul <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>

        <ol className="features-grid">
          {features.map((f) => (
            <li key={f.number} className="feature-card">
              <div className="feature-icon" aria-hidden="true">{f.number}</div>
              <h2 className="feature-title">{f.title}</h2>
              <p className="feature-desc">{f.desc}</p>
            </li>
          ))}
        </ol>

        <dl className="stats-strip">
          {[
            { value: stats.levels, label: "Niveaux" },
            { value: stats.semesters, label: "Semestres" },
            { value: stats.modules, label: "Modules" },
          ].map((s) => (
            <div key={s.label} className="stat-item">
              <dt className="stat-label">{s.label}</dt>
              <dd className="stat-value">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </main>
  )
}
