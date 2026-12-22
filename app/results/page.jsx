"use client"

import { Suspense, useMemo } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import Header from "@/components/Header"
import ResultsCard from "@/components/ResultsCard"
import { computeSemesterReport, getModuleStatus, loadModules } from "@/lib/grading"

function ResultsContent() {
  const searchParams = useSearchParams()
  const year = searchParams.get("year")
  const semester = searchParams.get("semester")

  // Tout est relu depuis le navigateur puis recalculé : aucune moyenne ne vient de l'URL
  const { report, known } = useMemo(() => {
    const modules = loadModules(year, semester)
    const complete = modules.length > 0 && modules.every((m) => getModuleStatus(m).ready)
    return { known: modules.length > 0, report: complete ? computeSemesterReport(year, semester, modules) : null }
  }, [year, semester])

  return (
    <>
      <Header title="Résultats" />
      {report ? <ResultsCard year={year} semester={semester} report={report} /> : (
        <main className="error-state">
          <h1>Résultats indisponibles</h1>
          <p>
            {known
              ? "Les notes de ce semestre ne sont pas toutes saisies sur cet appareil. Complétez-les pour voir vos résultats."
              : "Ce semestre n'existe pas ou n'est pas encore disponible."}
          </p>
          <Link className="btn btn-primary" href={known ? `/grades?year=${year}&semester=${semester}` : "/semesters"}>
            {known ? "Compléter mes notes" : "Choisir un semestre"}
          </Link>
        </main>
      )}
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
