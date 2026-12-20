"use client"

import { useState } from "react"
import { Check } from "lucide-react"

const years = [
  {
    id: 1,
    label: "1ère Année",
    desc: "Fondamentaux & découverte",
    color: "var(--color-blue-500)",
    bg: "var(--color-blue-100)",
    icon: "📚",
  },
  {
    id: 2,
    label: "2ème Année",
    desc: "Algorithmique & réseaux",
    color: "var(--color-purple-500)",
    bg: "var(--color-purple-100)",
    icon: "💻",
  },
  {
    id: 3,
    label: "3ème Année",
    desc: "IA & Cloud Computing",
    color: "var(--color-teal-500)",
    bg: "var(--color-teal-100)",
    icon: "🤖",
  },
  {
    id: 4,
    label: "4ème Année",
    desc: "Projet professionnel",
    color: "var(--color-amber-500)",
    bg: "var(--color-amber-100)",
    icon: "🎓",
  },
]

const semesters = [
  {
    id: 1,
    label: "Semestre 1",
    desc: "Septembre à janvier",
    color: "var(--color-primary)",
    bg: "var(--color-primary-light)",
    badge: "S1",
  },
  {
    id: 2,
    label: "Semestre 2",
    desc: "Février à juin",
    color: "var(--color-secondary)",
    bg: "var(--color-secondary-light)",
    badge: "S2",
  },
]

export default function SemesterCard({ onContinue }) {
  const [selectedYear, setSelectedYear] = useState(null)
  const [selectedSemester, setSelectedSemester] = useState(null)

  const handleClick = () => {
    if (selectedYear && selectedSemester) {
      onContinue(selectedYear, selectedSemester)
    }
  }

  return (
    <div className="semester-page">
      <div className="semester-content">
        {/* Header */}
        <div className="semester-header">
          <span className="badge badge-primary">Étape 1 sur 3</span>
          <h1>Choisissez votre <span className="accent">profil académique</span></h1>
          <p>Sélectionnez votre année et votre semestre pour commencer</p>
        </div>

        {/* Year selection */}
        <div className="selection-section">
          <div className="section-header" id="year-heading">
            <div className="section-heading">
              <span className="section-marker" aria-hidden="true" />
              <h2>Année académique</h2>
            </div>
            <p className="section-hint">Choisissez votre année d&apos;études</p>
          </div>
          <div className="selection-grid years-grid" role="group" aria-labelledby="year-heading">
            {years.map((year) => {
              const isSelected = selectedYear === year.id
              return (
                <button
                  key={year.id}
                  onClick={() => setSelectedYear(year.id)}
                  aria-pressed={isSelected}
                  className={`year-card ${isSelected ? "selected" : ""}`}
                  style={{ "--card-color": year.color, "--card-bg": year.bg }}
                >
                  <span className="card-border" aria-hidden="true" />
                  <div className="card-icon" aria-hidden="true">
                    <span className="year-number">{year.label.charAt(0)}</span>
                  </div>
                  <div className="card-content">
                    <div className="card-title">{year.label}</div>
                    <div className="card-desc">{year.desc}</div>
                  </div>
                  {isSelected && (
                    <span className="card-check" aria-hidden="true">
                      <Check size={16} />
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Semester selection */}
        <div className="selection-section">
          <div className="section-header" id="semester-heading">
            <div className="section-heading">
              <span className="section-marker" aria-hidden="true" />
              <h2>Semestre</h2>
            </div>
            <p className="section-hint">Choisissez votre semestre</p>
          </div>
          <div className="selection-grid semesters-grid" role="group" aria-labelledby="semester-heading">
            {semesters.map((sem) => {
              const isSelected = selectedSemester === sem.id
              return (
                <button
                  key={sem.id}
                  onClick={() => setSelectedSemester(sem.id)}
                  aria-pressed={isSelected}
                  className={`semester-card-item ${isSelected ? "selected" : ""}`}
                  style={{ "--card-color": sem.color, "--card-bg": sem.bg }}
                >
                  <span className="semester-border" aria-hidden="true" />
                  <div className="semester-icon" aria-hidden="true">
                    <span style={{ fontSize: "1.25rem", fontWeight: 700 }}>{sem.badge}</span>
                  </div>
                  <div className="semester-content">
                    <div className="semester-header-row">
                      <span className="semester-title">{sem.label}</span>
                      <span className="semester-badge">{sem.badge}</span>
                    </div>
                    <div className="semester-desc">{sem.desc}</div>
                  </div>
                  {isSelected && (
                    <span className="semester-check" aria-hidden="true">
                      <Check size={18} />
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="actions-row">
          <button
            onClick={handleClick}
            disabled={!selectedYear || !selectedSemester}
            className="btn btn-primary btn-lg selection-continue"
          >
            <span>Continuer pour saisir les notes</span>
            <span aria-hidden="true">→</span>
          </button>
          <button
            onClick={() => { setSelectedYear(null); setSelectedSemester(null) }}
            disabled={!selectedYear && !selectedSemester}
            className="btn btn-secondary btn-lg"
          >
            <span aria-hidden="true">↺</span> Réinitialiser
          </button>
        </div>

        {/* Selection summary */}
        {(selectedYear || selectedSemester) && (
          <div className="selection-summary" role="status" aria-live="polite">
            <span>
              Sélection :{" "}
              {selectedYear && <strong>{years.find((y) => y.id === selectedYear)?.label}</strong>}
              {selectedYear && selectedSemester && <span className="separator"> · </span>}
              {selectedSemester && <strong>{semesters.find((s) => s.id === selectedSemester)?.label}</strong>}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}