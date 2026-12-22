"use client"

import { Suspense, useMemo } from "react"
import { useSearchParams } from "next/navigation"
import Header from "@/components/Header"
import ResultsCard from "@/components/ResultsCard"
import { IncompleteReport, MissingProgramReport } from "@/components/ErrorReport"
import { computeSemesterReport, getModuleStatus, loadModules } from "@/lib/grading"

function ResultsContent() {
  const searchParams = useSearchParams()
  const year = searchParams.get("year")
  const semester = searchParams.get("semester")

  // Tout est relu depuis le navigateur puis recalculé : aucune moyenne ne vient de l'URL
  const { modules, report } = useMemo(() => {
    const modules = loadModules(year, semester)
    const complete = modules.length > 0 && modules.every((m) => getModuleStatus(m).ready)
    return { modules, report: complete ? computeSemesterReport(year, semester, modules) : null }
  }, [year, semester])

  return (
    <>
      <Header title="Résultats" />
      {report
        ? <ResultsCard year={year} semester={semester} report={report} />
        : modules.length > 0
          ? <IncompleteReport year={year} semester={semester} modules={modules} />
          : <MissingProgramReport year={year} semester={semester} />}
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
