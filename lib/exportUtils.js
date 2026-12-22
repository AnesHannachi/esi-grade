// ─── exportUtils.js ─────────────────────────────────────────────────────────
// Exports grades data to Excel (.xlsx) or PDF using jsPDF + jspdf-autotable
import { formatPercent, getMention, PASS_MARK } from "@/lib/grading"

const fileSafe = (s) => s.replace(/[^\w-]+/g, "_")

/* ══════════════════════════════════════════════════════════
   EXCEL EXPORT
════════════════════════════════════════════════ */
export async function exportToExcel({ grades, average, report, period }) {
  const XLSX = await import("xlsx")

  const wb = XLSX.utils.book_new()

  // ── Sheet 1 : Résumé ────────────────────────────────────
  const summaryRows = [
    ["ESIGRADE – Relevé de Notes"],
    [],
    ["Période", period],
    ["Nombre de modules", grades.length],
    ["Moyenne Générale", Number(average).toFixed(2)],
    ["Mention", getMention(average)],
    [],
    ["Modules validés (≥10)", grades.filter((g) => g.average >= 10).length],
    ["Modules non validés (<10)", grades.filter((g) => g.average < 10).length],
    ["Décision", report?.semesterValidated ? "Semestre validé" : "Semestre non validé"],
    ...(report?.hasCredits ? [["Crédits acquis (estimation)", `${report.creditsEarned} / ${report.creditsTotal}`]] : []),
  ]
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows)
  wsSummary["!cols"] = [{ wch: 28 }, { wch: 22 }]
  XLSX.utils.book_append_sheet(wb, wsSummary, "Résumé")

  // ── Sheet UE ────────────────────────────────────────────
  if (report?.ues?.length) {
    const ueRows = [["UE", "Type", "Coef", "Moyenne UE", "Crédits", "Module", "Intitulé", "Coef module", "Moyenne module"]]
    report.ues.forEach((u) => {
      u.modules.forEach((m, i) => {
        ueRows.push([
          i === 0 ? u.code : "",
          i === 0 ? u.type : "",
          i === 0 ? u.coefficient : "",
          i === 0 ? Number(u.average.toFixed(2)) : "",
          i === 0 && u.credits != null ? `${u.creditsEarned} / ${u.credits}` : "",
          m.code ?? "",
          m.name,
          m.coefficient,
          Number(Number(m.average).toFixed(2)),
        ])
      })
    })
    const wsUe = XLSX.utils.aoa_to_sheet(ueRows)
    wsUe["!cols"] = [{ wch: 10 }, { wch: 16 }, { wch: 6 }, { wch: 12 }, { wch: 10 }, { wch: 9 }, { wch: 50 }, { wch: 12 }, { wch: 15 }]
    XLSX.utils.book_append_sheet(wb, wsUe, "UE")
  }

  // ── Sheet 2 : Détail des notes ──────────────────────────
  const headerRow = ["Module", "Contrôle", "Type", "Pondération (%)", "Note /20", "Moyenne Module", "Mention"]
  const detailRows = [headerRow]

  grades.forEach((g) => {
    const controls = g.controls || [
      { label: g.note1?.name || "Note 1", type: "–", percent: g.note1?.percent ?? 0, value: g.note1?.value ?? 0 },
      { label: g.note2?.name || "Note 2", type: "–", percent: g.note2?.percent ?? 0, value: g.note2?.value ?? 0 },
    ]
    controls.forEach((c, i) => {
      detailRows.push([
        i === 0 ? (g.code ? `${g.code} – ${g.name}` : g.name) : "",
        c.label || c.type,
        c.type || "–",
        `${c.percent}%`,
        Number(c.value).toFixed(2),
        i === 0 ? Number(g.average).toFixed(2) : "",
        i === 0 ? getMention(g.average) : "",
      ])
    })
    detailRows.push(["", "", "", "", "", "", ""])
  })

  detailRows.push([
    "MOYENNE GÉNÉRALE", "", "", "", "", Number(average).toFixed(2), getMention(average),
  ])

  const wsDetail = XLSX.utils.aoa_to_sheet(detailRows)
  wsDetail["!cols"] = [
    { wch: 50 }, { wch: 26 }, { wch: 8 }, { wch: 16 }, { wch: 10 }, { wch: 16 }, { wch: 14 },
  ]
  XLSX.utils.book_append_sheet(wb, wsDetail, "Détail des Notes")

  // ── Sheet 3 : Classement ────────────────────────────────
  const sorted = [...grades].sort((a, b) => b.average - a.average)
  const rankRows = [
    ["Classement", "Module", "Moyenne /20", "Mention"],
    ...sorted.map((g, i) => [i + 1, g.code ? `${g.code} – ${g.name}` : g.name, Number(g.average).toFixed(2), getMention(g.average)]),
  ]
  const wsRank = XLSX.utils.aoa_to_sheet(rankRows)
  wsRank["!cols"] = [{ wch: 12 }, { wch: 50 }, { wch: 14 }, { wch: 18 }]
  XLSX.utils.book_append_sheet(wb, wsRank, "Classement")

  // ── Download ────────────────────────────────────────────
  XLSX.writeFile(wb, `ESIGRADE_${fileSafe(period)}.xlsx`)
}

/* ══════════════════════════════════════════════════════════
   PDF EXPORT
════════════════════════════════════════════════ */
// Pensé pour l'impression : fond blanc, peu d'encre, lisible en noir et blanc.
const PDF = {
  ink: [17, 24, 39],
  muted: [90, 99, 112],
  line: [203, 213, 225],
  shade: [241, 245, 249],
  accent: [3, 105, 161],
  danger: [185, 28, 28],
  margin: 14,
}

export async function exportToPDF({ average, report, period }) {
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")])

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })
  const pageW = doc.internal.pageSize.getWidth()
  const pageH = doc.internal.pageSize.getHeight()
  const right = pageW - PDF.margin
  const moduleCount = report.grades.length

  const write = (text, x, y, { size = 9, style = "normal", color = PDF.ink, font = "helvetica", align = "left" } = {}) => {
    doc.setFont(font, style)
    doc.setFontSize(size)
    doc.setTextColor(...color)
    doc.text(text, x, y, { align })
  }

  // ── En-tête ─────────────────────────────────────────────
  write("Relevé de notes", PDF.margin, 21, { size: 20, style: "bold", font: "times" })
  write(`${period} · ${moduleCount} modules`, PDF.margin, 28, { size: 10.5, color: PDF.muted })
  write("ESI-Grade", right, 21, { size: 11, style: "bold", color: PDF.accent, align: "right" })
  const date = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
  write(`Généré le ${date}`, right, 28, { color: PDF.muted, align: "right" })

  // ── Synthèse ────────────────────────────────────────────
  const summary = [
    ["Moyenne générale", `${average.toFixed(2)} / 20`],
    ["Mention", getMention(average)],
    ["Semestre", report.semesterValidated ? "Validé" : "Non validé"],
    report.hasCredits
      ? ["Crédits (estimation)", `${report.creditsEarned} / ${report.creditsTotal}`]
      : ["UE validées", `${report.ues.filter((u) => u.validated).length} / ${report.ues.length}`],
  ]
  const boxY = 34
  const boxH = 18
  const cellW = (right - PDF.margin) / summary.length
  doc.setDrawColor(...PDF.line)
  doc.setLineWidth(0.3)
  doc.rect(PDF.margin, boxY, right - PDF.margin, boxH)
  summary.forEach(([label, value], i) => {
    const x = PDF.margin + i * cellW
    if (i > 0) doc.line(x, boxY, x, boxY + boxH)
    write(label, x + 4, boxY + 6.5, { size: 8, color: PDF.muted })
    const failed = !report.semesterValidated && (i === 0 || i === 2)
    write(value, x + 4, boxY + 13.5, { size: 13, style: "bold", color: failed ? PDF.danger : PDF.ink })
  })

  // ── Tableau unique : chaque UE suivie de ses modules ────
  const gradeStyle = (score) => ({ fontStyle: "bold", textColor: score < PASS_MARK ? PDF.danger : PDF.ink })
  const body = report.ues.flatMap((u) => {
    const ueCell = (content, styles = {}) => ({ content, styles: { fillColor: PDF.shade, fontStyle: "bold", ...styles } })
    return [
      [
        ueCell(`${u.code} · UE ${u.type}`, { halign: "left" }),
        ueCell(""),
        ueCell(String(u.coefficient)),
        ...(report.hasCredits ? [ueCell(`${u.creditsEarned} / ${u.credits}`)] : []),
        ueCell(u.average.toFixed(2), gradeStyle(u.average)),
      ],
      ...u.modules.map((m) => [
        `${m.code} – ${m.name}`,
        // Espaces insécables : un contrôle n'est jamais coupé entre deux lignes
        m.controls.map((c) => `${c.type} ${formatPercent(c.percent)}% : ${Number(c.value).toFixed(2)}`.replaceAll(" ", "\u00a0")).join("   "),
        String(m.coefficient),
        ...(report.hasCredits ? [String(m.credits)] : []),
        { content: m.average.toFixed(2), styles: gradeStyle(m.average) },
      ]),
    ]
  })

  autoTable(doc, {
    startY: boxY + boxH + 7,
    margin: { left: PDF.margin, right: PDF.margin, top: 16, bottom: 18 },
    head: [["Module", "Contrôles (note / 20)", "Coef", ...(report.hasCredits ? ["Crédits"] : []), "Moyenne"]],
    body,
    theme: "plain",
    rowPageBreak: "avoid",
    styles: {
      font: "helvetica",
      fontSize: 8.5,
      cellPadding: { top: 2, right: 2.5, bottom: 2, left: 2.5 },
      valign: "middle",
      halign: "center",
      textColor: PDF.ink,
      lineColor: PDF.line,
      lineWidth: { bottom: 0.2 },
    },
    headStyles: { fontStyle: "bold", textColor: PDF.muted, fontSize: 8, lineColor: PDF.ink, lineWidth: { bottom: 0.4 } },
    columnStyles: {
      0: { halign: "left", cellWidth: 63 },
      1: { halign: "left", cellWidth: "auto", fontSize: 8 },
      2: { cellWidth: 13 },
      3: { cellWidth: 18 },
      4: { cellWidth: 19 },
    },
    didParseCell({ section, column, cell }) {
      if (section === "head" && column.index < 2) cell.styles.halign = "left"
    },
  })

  // ── Pied de page (écrit à la fin : le total de pages est alors connu) ──
  const pages = doc.getNumberOfPages()
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p)
    write("Calcul personnel, sans valeur officielle. Seule la délibération de l'école fait foi.", PDF.margin, pageH - 9, { size: 7.5, color: PDF.muted })
    write(`Page ${p} / ${pages}`, right, pageH - 9, { size: 7.5, color: PDF.muted, align: "right" })
  }

  doc.save(`ESIGRADE_${fileSafe(period)}.pdf`)
}
