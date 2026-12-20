// ─── exportUtils.js ─────────────────────────────────────────────────────────
// Exports grades data to Excel (.xlsx) or PDF using jsPDF + jspdf-autotable
import { getMention } from "@/lib/grading"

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
export async function exportToPDF({ grades, average, report, period }) {
  const { default: jsPDF } = await import("jspdf")
  const { default: autoTable } = await import("jspdf-autotable")

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })
  const pageW = doc.internal.pageSize.getWidth()

  // ── Color palette matching the design system ──
  const C = {
    dark:    [17, 24, 39],        // #111827
    bg:      [31, 41, 55],        // #1F2937
    elevated: [39, 52, 73],       // #273449
    primary: [56, 189, 248],      // #38BDF8
    primaryHover: [96, 165, 250], // #60A5FA
    secondary: [20, 184, 166],    // #14B8A6
    success: [20, 184, 166],      // #14B8A6
    warning: [245, 158, 11],      // #F59E0B
    danger:  [239, 68, 68],       // #EF4444
    info:    [56, 189, 248],      // #38BDF8
    white:   [249, 250, 251],     // #F9FAFB
    muted:   [156, 163, 175],     // #9CA3AF
    border:  [55, 65, 81],        // #374151
  }

  const scoreColor = (s) =>
    s >= 16 ? C.success : s >= 14 ? C.primary : s >= 10 ? C.warning : C.danger

  const getMentionLabel = getMention

  // ── Header banner ───────────────────────────────────────
  doc.setFillColor(...C.dark)
  doc.rect(0, 0, pageW, 42, "F")

  // Accent bar
  doc.setFillColor(...C.primary)
  doc.rect(0, 0, pageW, 3, "F")

  doc.setTextColor(...C.white)
  doc.setFontSize(22)
  doc.setFont("helvetica", "bold")
  doc.text("ESIGRADE", 14, 16)

  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.setTextColor(...C.muted)
  doc.text("Relevé de Notes Académiques", 14, 23)

  doc.setFontSize(9)
  doc.text(`${period}  ·  ${grades.length} modules`, 14, 30)
  doc.text(`Généré le ${new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}`, 14, 36)

  // ── Average badge (top right) ────────────────────────────
  const col = scoreColor(average)
  doc.setFillColor(...col)
  doc.roundedRect(pageW - 54, 8, 40, 26, 4, 4, "F")
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(18)
  doc.setFont("helvetica", "bold")
  doc.text(Number(average).toFixed(2), pageW - 34, 22, { align: "center" })
  doc.setFontSize(8)
  doc.setFont("helvetica", "normal")
  doc.text(getMentionLabel(average), pageW - 34, 29, { align: "center" })

  let yPos = 50

  // ── Summary stats row ────────────────────────────────────
  const above10 = grades.filter((g) => g.average >= 10).length
  const below10 = grades.length - above10
  const best    = grades.reduce((b, g) => (g.average > b.average ? g : b), grades[0])
  const worst   = grades.reduce((b, g) => (g.average < b.average ? g : b), grades[0])

  const chips = [
    report?.hasCredits
      ? { label: "Crédits (estim.)", value: `${report.creditsEarned}/${report.creditsTotal}`, color: C.success }
      : { label: "Modules validés", value: `${above10}`, color: C.success },
    { label: "Non validés",     value: `${below10}`, color: C.danger },
    { label: "Meilleure note",  value: best?.average.toFixed(2) ?? "–", color: C.info },
    { label: "Note la + basse", value: worst?.average.toFixed(2) ?? "–", color: C.warning },
  ]

  const chipW = (pageW - 28 - 9) / 4
  chips.forEach((chip, i) => {
    const x = 14 + i * (chipW + 3)
    doc.setFillColor(...C.elevated)
    doc.roundedRect(x, yPos, chipW, 18, 3, 3, "F")
    doc.setFillColor(...chip.color)
    doc.roundedRect(x, yPos, 3, 18, 1, 1, "F")
    doc.setTextColor(...chip.color)
    doc.setFontSize(14)
    doc.setFont("helvetica", "bold")
    doc.text(chip.value, x + 10, yPos + 10)
    doc.setTextColor(...C.muted)
    doc.setFontSize(7)
    doc.setFont("helvetica", "normal")
    doc.text(chip.label, x + 10, yPos + 15)
  })

  yPos += 26

  // ── Module detail table ──────────────────────────────────
  // ── UE table ─────────────────────────────────────────────
  if (report?.ues?.length) {
    doc.setTextColor(...C.dark)
    doc.setFontSize(11)
    doc.setFont("helvetica", "bold")
    doc.text("Unités d'enseignement", 14, yPos)
    autoTable(doc, {
      startY: yPos + 3,
      head: [["UE", "Type", "Coef", "Modules", "Moy. UE", ...(report.hasCredits ? ["Crédits"] : [])]],
      body: report.ues.map((u) => [
        u.code, u.type, u.coefficient,
        u.modules.map((m) => `${m.code ?? m.name} (${Number(m.average).toFixed(2)})`).join(", "),
        u.average.toFixed(2),
        ...(report.hasCredits ? [`${u.creditsEarned}/${u.credits}`] : []),
      ]),
      theme: "grid",
      styles: { font: "helvetica", fontSize: 8, cellPadding: 2.5, textColor: C.dark, lineColor: [226, 232, 240] },
      headStyles: { fillColor: C.dark, textColor: [255, 255, 255], fontStyle: "bold" },
      columnStyles: { 0: { fontStyle: "bold" }, 2: { halign: "center" }, 4: { halign: "center", fontStyle: "bold" }, 5: { halign: "center" } },
      didParseCell(data) {
        if (data.section === "body" && data.column.index === 4) {
          data.cell.styles.textColor = scoreColor(report.ues[data.row.index].average)
        }
      },
    })
    yPos = doc.lastAutoTable.finalY + 10
  }

  doc.setTextColor(...C.dark)
  doc.setFontSize(11)
  doc.setFont("helvetica", "bold")
  doc.text("Détail des notes par module", 14, yPos)
  yPos += 5

  const tableBody = []
  grades.forEach((g) => {
    const controls = g.controls || [
      { label: g.note1?.name || "Note 1", type: "–", percent: g.note1?.percent ?? 0, value: g.note1?.value ?? 0 },
      { label: g.note2?.name || "Note 2", type: "–", percent: g.note2?.percent ?? 0, value: g.note2?.value ?? 0 },
    ]
    controls.forEach((c, ci) => {
      tableBody.push({
        module:  ci === 0 ? (g.code ? `${g.code} – ${g.name}` : g.name) : "",
        type:    c.type || c.label || "–",
        percent: `${c.percent}%`,
        note:    Number(c.value).toFixed(2),
        avg:     ci === 0 ? Number(g.average).toFixed(2) : "",
        mention: ci === 0 ? getMentionLabel(g.average) : "",
        _avg:    g.average,
        _first:  ci === 0,
      })
    })
  })

  autoTable(doc, {
    startY: yPos,
    head: [["Module", "Type", "Pond.", "Note /20", "Moy. /20", "Mention"]],
    body: tableBody.map((r) => [r.module, r.type, r.percent, r.note, r.avg, r.mention]),
    theme: "plain",
    styles: {
      font: "helvetica",
      fontSize: 8.5,
      cellPadding: { top: 3, right: 4, bottom: 3, left: 4 },
      textColor: C.white,
      fillColor: C.dark,
    },
    headStyles: {
      fillColor: C.primary,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8.5,
    },
    alternateRowStyles: { fillColor: C.elevated },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 52 },
      1: { cellWidth: 30 },
      2: { cellWidth: 18, halign: "center" },
      3: { cellWidth: 20, halign: "center" },
      4: { cellWidth: 22, halign: "center", fontStyle: "bold" },
      5: { cellWidth: 28, halign: "center" },
    },
    didParseCell(data) {
      if (data.column.index === 4 && data.section === "body") {
        const row = tableBody[data.row.index]
        if (row?._first && row._avg !== undefined) {
          const sc = scoreColor(row._avg)
          data.cell.styles.textColor = sc
        }
      }
    },
    didDrawPage(data) {
      const pCount = doc.internal.getNumberOfPages()
      doc.setFontSize(7)
      doc.setTextColor(...C.muted)
      doc.text(
        `ESIGRADE · Page ${data.pageNumber} / ${pCount}`,
        pageW / 2,
        doc.internal.pageSize.getHeight() - 6,
        { align: "center" }
      )
    },
  })

  // ── Final average row ────────────────────────────────────
  const finalY = doc.lastAutoTable.finalY + 4
  if (finalY < doc.internal.pageSize.getHeight() - 20) {
    const avgColor = scoreColor(average)
    doc.setFillColor(...avgColor)
    doc.roundedRect(14, finalY, pageW - 28, 12, 3, 3, "F")
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(10)
    doc.setFont("helvetica", "bold")
    doc.text(`Moyenne Générale : ${Number(average).toFixed(2)} / 20  –  ${getMentionLabel(average)}`, pageW / 2, finalY + 7.5, { align: "center" })
  }

  // ── Download ────────────────────────────────────────────
  doc.save(`ESIGRADE_${fileSafe(period)}.pdf`)
}
