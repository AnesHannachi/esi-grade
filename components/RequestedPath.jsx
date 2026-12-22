"use client"

import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

const readPath = () => {
  const { pathname } = window.location
  try {
    return decodeURI(pathname)
  } catch {
    return pathname
  }
}

/** Adresse demandée. Vide au rendu serveur, car la page 404 est générée à l'avance. */
export default function RequestedPath() {
  const path = useSyncExternalStore(subscribe, readPath, () => "")
  return path ? <code className="nf-path">{path}</code> : "demandée"
}
