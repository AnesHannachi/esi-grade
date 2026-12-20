"use client"

import { useState } from "react"
import { Check, ArrowRight } from "lucide-react"
import { levels, getSemester } from "@/lib/coursesData"

// Une couleur unie par niveau (pas de dégradé), définie dans globals.css
const levelVars = (id) => ({ "--card-color": `var(--level-${id})`, "--card-bg": `var(--level-${id}-bg)` })

const countModules = (sem) => sem?.ues.reduce((n, u) => n + u.modules.length, 0) ?? 0

export default function SemesterCard({ onContinue }) {
  const [selectedYear, setSelectedYear] = useState(null)
  const [selectedSemester, setSelectedSemester] = useState(null)

  const level = levels.find((l) => l.id === selectedYear)
  const ready = selectedYear && selectedSemester

  const handleContinue = () => {
    if (ready) onContinue(selectedYear, selectedSemester)
  }

  return (
    <main className="semester-page">
      <div className="semester-layout">
        <div className="semester-header">
          <span className="badge badge-primary">Étape 1 sur 3</span>
          <h1>Choisissez votre <span className="accent">niveau</span></h1>
          <p>Sélectionnez votre année puis votre semestre</p>
        </div>

        {/* Niveau */}
        <section className="selection-section" aria-labelledby="year-heading">
          <div className="section-header">
            <div className="section-heading">
              <h2 id="year-heading">Année académique</h2>
            </div>
          </div>
          <div className="selection-grid years-grid" role="group" aria-labelledby="year-heading">
            {levels.map((l) => {
              const isSelected = selectedYear === l.id
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => { setSelectedYear(l.id); setSelectedSemester(null) }}
                  aria-pressed={isSelected}
                  disabled={!l.available}
                  className={`year-card ${isSelected ? "selected" : ""}`}
                  style={levelVars(l.id)}
                >
                  <div className="card-icon" aria-hidden="true">
                    <span className="year-number">{l.code}</span>
                  </div>
                  <div className="card-content">
                    <div className="card-title">{l.label}</div>
                    <div className="card-cycle">{l.cycle}</div>
                    <div className="card-desc">{l.desc}</div>
                  </div>
                  {!l.available && <span className="card-soon">Bientôt</span>}
                  {isSelected && (
                    <span className="card-check" aria-hidden="true"><Check size={16} /></span>
                  )}
                </button>
              )
            })}
          </div>
        </section>

        {/* Semestre */}
        <section className={`selection-section ${selectedYear ? "" : "is-locked"}`} aria-labelledby="semester-heading">
          <div className="section-header">
            <div className="section-heading">
              <h2 id="semester-heading">Semestre</h2>
            </div>
            {!selectedYear && <p className="section-hint">Choisissez d&apos;abord une année</p>}
          </div>
          <div className="selection-grid semesters-grid" role="group" aria-labelledby="semester-heading">
            {[1, 2].map((id) => {
              const sem = selectedYear ? getSemester(selectedYear, id) : null
              const isSelected = selectedSemester === id
              const n = countModules(sem)
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedSemester(id)}
                  aria-pressed={isSelected}
                  disabled={!selectedYear || !sem}
                  className={`semester-card-item ${isSelected ? "selected" : ""}`}
                  style={selectedYear ? levelVars(selectedYear) : undefined}
                >
                  <div className="semester-icon" aria-hidden="true">{sem?.code ?? `S${id}`}</div>
                  <div className="semester-text">
                    <span className="semester-title">Semestre {id}</span>
                    <span className="semester-desc">
                      {sem
                        ? `Session de ${sem.session.toLowerCase()} · ${n} modules${sem.credits ? ` · ${sem.credits} crédits` : ""}`
                        : "Sélectionnez une année"}
                    </span>
                  </div>
                  {isSelected && (
                    <span className="semester-check" aria-hidden="true"><Check size={18} /></span>
                  )}
                </button>
              )
            })}
          </div>
        </section>

        <div className="actions-row">
          <button
            type="button"
            onClick={handleContinue}
            disabled={!ready}
            className="btn btn-primary btn-lg selection-continue"
          >
            {ready
              ? <>Saisir les notes · {level?.code} {getSemester(selectedYear, selectedSemester)?.code} <ArrowRight size={18} aria-hidden="true" /></>
              : "Sélectionnez une année et un semestre"}
          </button>
        </div>
      </div>
    </main>
  )
}
