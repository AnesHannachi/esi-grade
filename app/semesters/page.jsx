"use client"
import { useRouter } from "next/navigation"
import Header from "@/components/Header"
import SemesterCard from "@/components/SemesterCard"

export default function SemestersPage() {
  const router = useRouter()

  const handleContinue = (year, semester) => {
    router.push(`/grades?year=${year}&semester=${semester}`)
  }

  return (
    <>
      <Header title="Sélection" />
      <SemesterCard onContinue={handleContinue} />
    </>
  )
}