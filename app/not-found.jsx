import Header from "@/components/Header"
import RequestedPath from "@/components/RequestedPath"
import { LostPageReport } from "@/components/ErrorReport"

export const metadata = { title: "Page introuvable" }

export default function NotFound() {
  return (
    <>
      <Header title="Page introuvable" />
      <LostPageReport lead={<>l&apos;adresse <RequestedPath /> n&apos;existe pas.</>} />
    </>
  )
}
