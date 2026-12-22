import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { getLevel, getPeriodLabel, getSemester } from "@/lib/coursesData"
import { computeModuleAverage, getMention, getModuleStatus, PASS_MARK } from "@/lib/grading"

/* ════════════════════════════════════════════════════════════════
   Écrans d'erreur : chaque problème reçoit son relevé de notes.
   Un seul design (ErrorReport), une variante par situation.
   ═══════════════════════════════════════════════════════════════ */

const typeVars = (type) => {
  const k = type.toLowerCase()
  return { "--type-color": `var(--color-type-${k})`, "--type-bg": `var(--color-type-${k}-bg)`, "--type-text": `var(--color-type-${k}-text)` }
}

/** rows / footer : { tag, type, label, middle, value, failed }. `type` colore l'étiquette (CI, CF, TP…). */
function ErrorReport({ score, unit, neutral = false, title, lead, code, caption, headings, rows, footer, children, note }) {
  return (
    <main className="nf">
      <div className="nf-intro">
        <p className={`nf-score ${neutral ? "is-neutral" : ""}`}>{score}{unit && <span>{unit}</span>}</p>
        <h1>{title}</h1>
        <p className="nf-lead">{lead}</p>
      </div>

      <table className="nf-report">
        <caption><span className="ue-code">{code}</span> {caption}</caption>
        <thead>
          <tr>{headings.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.tag}>
              <th scope="row">
                {r.type
                  ? <span className="legend-type" style={typeVars(r.type)}><strong>{r.tag}</strong> {r.label}</span>
                  : <><span className="ue-code">{r.tag}</span> {r.label}</>}
              </th>
              <td>{r.middle}</td>
              <td className={r.failed ? "is-failed" : undefined}>{r.value}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">{footer.label}</th>
            <td>{footer.middle}</td>
            <td className={footer.failed ? "is-failed" : undefined}>{footer.value}</td>
          </tr>
        </tfoot>
      </table>

      <div className="nf-actions">{children}</div>
      {note && <p className="nf-note">{note}</p>}
    </main>
  )
}

const HomeLink = () => <Link className="btn btn-secondary" href="/">Retour à l&apos;accueil</Link>

/** Relevé noté : la moyenne et la mention sont calculées par le moteur du site. */
function GradedReport({ controls, ...props }) {
  const average = computeModuleAverage(controls)
  return (
    <ErrorReport
      score={average.toFixed(2)}
      unit="/20"
      headings={["Contrôle", "Poids", "Note"]}
      rows={controls.map((c) => ({
        tag: c.type, type: c.type, label: c.label, middle: `${c.percent}%`, value: c.value.toFixed(2), failed: c.value < PASS_MARK,
      }))}
      footer={{ label: `Moyenne · ${getMention(average)}`, value: average.toFixed(2), failed: average < PASS_MARK }}
      {...props}
    />
  )
}

/** Adresse ou semestre inexistant. 20 % × 20 + 30 % × 0 + 50 % × 0.08 = 4.04 */
export function LostPageReport({ lead }) {
  return (
    <GradedReport
      title="Cette page n'a pas validé son semestre"
      lead={<>Erreur 404 : {lead}</>}
      code="UE4.04"
      caption="Relevé de la page perdue"
      controls={[
        { type: "TP", percent: 20, value: 20, label: "Avoir tenté sa chance" },
        { type: "CI", percent: 30, value: 0, label: "Adresse correcte" },
        { type: "CF", percent: 50, value: 0.08, label: "Existence de la page" },
      ]}
      note="Vos vraies notes, elles, sont toujours enregistrées sur cet appareil."
    >
      <Link className="btn btn-primary" href="/semesters">
        Aller au rattrapage : choisir un semestre <ArrowRight size={18} aria-hidden="true" />
      </Link>
      <HomeLink />
    </GradedReport>
  )
}

/** Bug inattendu (erreur 500). 20 % × 20 + 30 % × 0 + 50 % × 2 = 5.00 */
export function CrashReport({ onRetry }) {
  return (
    <GradedReport
      title="Le correcteur a perdu le fil"
      lead="Une erreur inattendue s'est produite. Vous n'y êtes pour rien."
      code="UE5.00"
      caption="Relevé de l'incident"
      controls={[
        { type: "TP", percent: 20, value: 20, label: "Votre comportement" },
        { type: "CI", percent: 30, value: 0, label: "Stabilité du site" },
        { type: "CF", percent: 50, value: 2, label: "Affichage de la page" },
      ]}
    >
      <button type="button" className="btn btn-primary" onClick={onRetry}>Repasser l&apos;épreuve : réessayer</button>
      <HomeLink />
    </GradedReport>
  )
}

/** Semestre sans programme : « absent » si le niveau est annoncé (2CS), sinon page perdue. */
export function MissingProgramReport({ year, semester }) {
  const level = getLevel(year)
  if (!level || level.available) {
    return <LostPageReport lead={year && semester ? "ce semestre n'existe pas." : "l'adresse n'indique aucun semestre."} />
  }
  return (
    <ErrorReport
      score="ABS"
      neutral
      title={`La ${level.code} est absente à l'épreuve`}
      lead={`Le programme de la ${level.code} n'est pas encore disponible sur ESI-Grade.`}
      code={level.code}
      caption={`${level.label}, ${level.cycle.toLowerCase()}`}
      headings={["Contrôle", "Poids", "Note"]}
      rows={[
        { tag: "TP", type: "TP", label: "Niveau annoncé", middle: "20%", value: "20.00" },
        { tag: "CI", type: "CI", label: "Liste des modules", middle: "30%", value: "ABS" },
        { tag: "CF", type: "CF", label: "Coefficients", middle: "50%", value: "ABS" },
      ]}
      footer={{ label: "Moyenne · non calculable", value: "ABS" }}
    >
      <Link className="btn btn-primary" href="/semesters">
        Choisir un niveau présent <ArrowRight size={18} aria-hidden="true" />
      </Link>
      <HomeLink />
    </ErrorReport>
  )
}

/** Résultats demandés alors que la saisie n'est pas terminée : montre ce qu'il reste par UE. */
export function IncompleteReport({ year, semester, modules }) {
  const isReady = (m) => getModuleStatus(m).ready
  const done = modules.filter(isReady).length
  return (
    <ErrorReport
      score={done}
      unit={`/${modules.length}`}
      neutral
      title={done === 0 ? "Copie blanche" : "Votre copie est incomplète"}
      lead="Il faut les notes de tous les modules, saisies sur cet appareil, pour calculer vos résultats."
      code={getPeriodLabel(year, semester)}
      caption="Modules complétés"
      headings={["Unité d'enseignement", "Modules", "Reste"]}
      rows={getSemester(year, semester).ues.map((u) => {
        const ueModules = modules.filter((m) => m.ue === u.code)
        const ready = ueModules.filter(isReady).length
        return { tag: u.code, label: u.type, middle: `${ready}/${ueModules.length}`, value: ueModules.length - ready || "✓" }
      })}
      footer={{ label: "Total", middle: `${done}/${modules.length}`, value: modules.length - done }}
    >
      <Link className="btn btn-primary" href={`/grades?year=${year}&semester=${semester}`}>
        {done === 0 ? "Saisir mes notes" : "Terminer ma copie"} <ArrowRight size={18} aria-hidden="true" />
      </Link>
      <Link className="btn btn-secondary" href="/semesters">Autre semestre</Link>
    </ErrorReport>
  )
}
