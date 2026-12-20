"use client"

import { Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import Header from "@/components/Header"
import ResultsCard from "@/components/ResultsCard"
import { decodeGrades } from "@/lib/grading"

const inRange = (n, min, max) => Number.isFinite(Number(n)) && Number(n) >= min && Number(n) <= max

const isValidPayload = (grades) =>
  Array.isArray(grades) && grades.length > 0 && grades.every((g) => {
    const controlsValid = g?.controls == null || (
      Array.isArray(g.controls) && g.controls.length > 0 &&
      g.controls.every((c) => c && inRange(c.value, 0, 20) && inRange(c.percent, 0, 100))
    )
    return g && typeof g.name === "string" && g.name.trim().length > 0 &&
      inRange(g.average, 0, 20) && Number(g.coefficient ?? 1) > 0 && controlsValid
  })

function ResultsContent() {
  const searchParams = useSearchParams()
  const year = searchParams.get("year")
  const semester = searchParams.get("semester")
  const gradesParam = searchParams.get("grades")

  let grades = []
  let dataError = null

  if (!year || !semester || !gradesParam) {
    dataError = "Les résultats sont incomplets. Revenez à la saisie des notes pour démarrer un calcul."
  } else {
    try {
      const decoded = decodeGrades(gradesParam)
      if (!isValidPayload(decoded)) throw new Error("Invalid grade payload")
      grades = decoded.map((g) => ({ ...g, average: Number(g.average), coefficient: Number(g.coefficient ?? 1) }))
    } catch {
      dataError = "Les données des notes sont illisibles ou invalides. Revenez à la saisie et réessayez."
    }
  }

  return (
    <>
      <Header title="Résultats" />
      {dataError ? (
        <main className="error-state" role="alert">
          <h1>Résultats indisponibles</h1>
          <p>{dataError}</p>
          <Link className="btn btn-primary" href="/semesters">Recommencer un calcul</Link>
        </main>
      ) : <ResultsCard year={year} semester={semester} grades={grades} />}
    </>
  )
}

export default function ResultsPage() {
  return (
    <Suspense fallback={
      <main className="page-loading" role="status" aria-live="polite">
        <span className="loading-spinner" aria-hidden="true" />
        Chargement des résultats…
      </main>
    }>
      <ResultsContent />
    </Suspense>
  )
}
