"use client"

import { useRouter, useSearchParams } from "next/navigation"
import Header from "@/components/Header"
import GradesForm from "@/components/GradesForm"
import { encodeGrades } from "@/lib/grading"

export default function GradesPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const year = searchParams.get("year")
  const semester = searchParams.get("semester")

  const handleSubmit = (gradesData) => {
    router.push(`/results?year=${year}&semester=${semester}&grades=${encodeGrades(gradesData)}`)
  }

  return (
    <>
      <Header title="Saisie des notes" />
      <GradesForm key={`${year}-${semester}`} year={year} semester={semester} onSubmit={handleSubmit} />
    </>
  )
}
