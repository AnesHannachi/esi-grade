"use client"

import { useState } from "react"

const years = [
  {
    id: 1,
    label: "1ère Année",
    desc: "Fondamentaux & découverte",
  },
  {
    id: 2,
    label: "2ème Année",
    desc: "Algorithmique & réseaux",
  },
  {
    id: 3,
    label: "3ème Année",
    desc: "IA & Cloud Computing",
  },
  {
    id: 4,
    label: "4ème Année",
    desc: "Projet professionnel",
  },
]

const semesters = [
  {
    id: 1,
    label: "Semestre 1",
    desc: "Septembre à janvier",
  },
  {
    id: 2,
    label: "Semestre 2",
    desc: "Février à juin",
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
        <div>
          <div className="section-heading" id="year-heading">
            <span className="section-marker" aria-hidden="true" />
            <h2>Année académique</h2>
          </div>
          <div className="selection-grid selection-grid-years" role="group" aria-labelledby="year-heading">
            {years.map((year) => {
              const isSelected = selectedYear === year.id
              return (
                <button
                  key={year.id}
                  onClick={() => setSelectedYear(year.id)}
                  aria-pressed={isSelected}
                  className={`selection-card ${isSelected ? "is-selected" : ""}`}
                >
                  <div className="selection-card-title">{year.label}</div>
                  <div className="selection-card-desc">{year.desc}</div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Semester selection */}
        <div>
          <div className="section-heading" id="semester-heading">
            <span className="section-marker" aria-hidden="true" />
            <h2>Semestre</h2>
          </div>
          <div className="selection-grid selection-grid-semesters" role="group" aria-labelledby="semester-heading">
            {semesters.map((sem) => {
              const isSelected = selectedSemester === sem.id
              return (
                <button
                  key={sem.id}
                  onClick={() => setSelectedSemester(sem.id)}
                  aria-pressed={isSelected}
                  className={`selection-card ${isSelected ? "is-selected" : ""}`}
                >
                  <div>
                    <div className="selection-card-title">{sem.label}</div>
                    <div className="selection-card-desc">{sem.desc}</div>
                  </div>
                  {isSelected && (
                    <span className="status-dot success" aria-hidden="true" />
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
              {selectedYear && selectedSemester && <span> · </span>}
              {selectedSemester && <strong>{semesters.find((s) => s.id === selectedSemester)?.label}</strong>}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}