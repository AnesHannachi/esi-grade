"use client"

import { useRouter, useSearchParams } from "next/navigation"
import Header from "@/components/Header"
import GradesForm from "@/components/GradesForm"

export default function GradesPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const year = searchParams.get("year")
  const semester = searchParams.get("semester")

  // Les notes restent dans le navigateur : l'URL n'indique que le semestre
  const handleSubmit = () => router.push(`/results?year=${year}&semester=${semester}`)

  return (
    <>
      <Header title="Saisie des notes" />
      <GradesForm key={`${year}-${semester}`} year={year} semester={semester} onSubmit={handleSubmit} />
    </>
  )
}
