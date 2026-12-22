import "./globals.css"
import { Inter, Source_Serif_4 } from "next/font/google"
import { ThemeProvider } from "@/components/ThemeProvider"

// Deux polices : Inter (texte, interface) + Source Serif 4 (titres, ton académique)
const sans = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" })
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-serif-src", display: "swap", weight: ["500", "600", "700"] })

export const metadata = {
  title: { default: "ESI-Grade — Calculez vos moyennes", template: "%s — ESI-Grade" },
  description: "Calculez vos moyennes par module, par UE et par semestre à l'ESI (1CP, 2CP, 1CS).",
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
}

// Sombre par défaut (attribut data-theme ci-dessous). Le script rétablit le mode clair
// avant le premier rendu si le visiteur l'a choisi : pas de flash.
const themeScript = `try{if(localStorage.getItem("esi-grade-theme-choice")==="light")document.documentElement.setAttribute("data-theme","light")}catch(e){}`

export default function RootLayout({ children }) {
  return (
    <html lang="fr" data-theme="dark" className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
