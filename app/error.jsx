"use client"

import { useEffect } from "react"
import Header from "@/components/Header"
import { CrashReport } from "@/components/ErrorReport"

export default function ErrorPage({ error, retry }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <>
      <Header title="Erreur" />
      <CrashReport onRetry={() => retry()} />
    </>
  )
}
