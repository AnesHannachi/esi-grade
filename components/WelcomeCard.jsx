import Link from "next/link"

const features = [
  {
    number: "01",
    title: "Choisissez votre année",
    desc: "Sélectionnez votre année académique et votre semestre d&apos;étude",
  },
  {
    number: "02",
    title: "Saisissez vos notes",
    desc: "Entrez vos notes de CI, CC, CF, TP pour chaque module",
  },
  {
    number: "03",
    title: "Obtenez vos résultats",
    desc: "Visualisez instantanément votre moyenne semestrielle",
  },
]

export default function WelcomeCard() {
  return (
    <div className="welcome-page">
      <div className="welcome-content">
        {/* Badge */}
        <div className="welcome-badge">
          <span className="badge badge-primary">École Supérieure d&apos;Informatique</span>
        </div>

        {/* Headline */}
        <h1 className="welcome-title">
          Prenez le contrôle de <span className="accent">votre parcours académique</span>
        </h1>

        {/* Subtitle */}
        <p className="welcome-subtitle">
          Bienvenue sur <strong>ESI-Grade</strong> - votre assistant pour
          calculer vos moyennes et suivre votre progression tout au long de votre scolarité.
        </p>

        {/* Feature cards */}
        <div className="features-grid">
          {features.map((f, i) => (
            <div key={i} className="feature-card">
              <div className="feature-icon" aria-hidden="true">{f.number}</div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* CTA Button */}
        <div className="welcome-cta">
          <Link
            href="/semesters"
            className="btn btn-primary btn-lg"
          >
            <span>Commencer le calcul</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Stats strip */}
        <div className="stats-strip" aria-label="Statistiques ESI-Grade">
          {[
            { value: "4", label: "Années" },
            { value: "8", label: "Semestres" },
            { value: "32+", label: "Modules" },
          ].map((stat, i) => (
            <div key={i} className="stat-item">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}