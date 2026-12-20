import "./globals.css"
import { Inter, Source_Serif_4 } from "next/font/google"
import { ThemeProvider } from "@/components/ThemeProvider"

// Deux polices : Inter (texte, interface) + Source Serif 4 (titres, ton académique)
const sans = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" })
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-serif-src", display: "swap", weight: ["500", "600", "700"] })

export const metadata = {
  title: "ESI-Grade — Calculez vos moyennes",
  description: "Calculez vos moyennes par module, par UE et par semestre à l'ESI (1CP, 2CP, 1CS).",
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
}

// Applique le thème choisi (clair par défaut) avant le premier rendu : pas de flash.
const themeScript = `(function(){try{var t=localStorage.getItem("esi-grade-theme");document.documentElement.setAttribute("data-theme",t==="dark"?"dark":"light")}catch(e){document.documentElement.setAttribute("data-theme","light")}})()`

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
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
