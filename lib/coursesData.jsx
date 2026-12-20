/* ════════════════════════════════════════════════════════════════
   ESI — Programme des études
   Structure : niveau → semestre → UE → modules

   ⚠️ Pondérations (CI / CC / CF / TP) :
   - 1CS S1 : pondérations réelles.
   - 1CP, 2CP et 1CS S2 : pondérations indicatives (à confirmer). L'étudiant
     peut les ajuster dans le formulaire. Ces semestres ont `weightsVerified: false`.
   ═══════════════════════════════════════════════════════════════ */

// ── Presets de pondération ([type, pourcentage]) ─────────────────
const W = {
  prog: [["TP", 20], ["CI", 30], ["CF", 50]],
  progCC: [["TP", 20], ["CC", 20], ["CF", 60]],
  archi: [["TP", 25], ["CI", 25], ["CF", 50]],
  math: [["CI", 33], ["CF", 67]],
  mathCC: [["CC", 20], ["CI", 30], ["CF", 50]],
  elec: [["CC", 25], ["CI", 25], ["CF", 50]],
  lang: [["CC", 40], ["CF", 60]],
  langCI: [["CC", 33], ["CI", 33], ["CF", 34]],
  disc: [["CI", 50], ["CF", 50]],
  project: [["CC", 60], ["CF", 40]],
}

const controls = (preset) => preset.map(([type, percent]) => ({ type, percent, value: "" }))

/** Crée un module. `credits` est optionnel (non communiqué pour le cycle supérieur). */
const mod = (code, name, coefficient, credits, preset) => ({
  code,
  name,
  coefficient,
  credits,
  defaultControls: controls(preset),
})

const UE_TYPES = {
  F: "Fondamentale",
  M: "Méthodologique",
  D: "Découverte",
  T: "Transversale",
}

const ue = (code, type, coefficient, credits, modules) => ({
  code,
  type: UE_TYPES[type],
  coefficient,
  credits,
  modules,
})

// ── Niveaux ──────────────────────────────────────────────────────
export const levels = [
  {
    id: 1,
    code: "1CP",
    label: "1ère année",
    cycle: "Cycle préparatoire",
    desc: "Algorithmique, architecture et mathématiques",
    available: true,
  },
  {
    id: 2,
    code: "2CP",
    label: "2ème année",
    cycle: "Cycle préparatoire",
    desc: "POO, bases de données et probabilités",
    available: true,
  },
  {
    id: 3,
    code: "1CS",
    label: "3ème année",
    cycle: "Cycle supérieur",
    desc: "Systèmes, réseaux et génie logiciel",
    available: true,
  },
  {
    id: 4,
    code: "2CS",
    label: "4ème année",
    cycle: "Cycle supérieur",
    desc: "Spécialité — bientôt disponible",
    available: false,
  },
]

// ── Programme ────────────────────────────────────────────────────
export const coursesData = {
  /* ═════════════ 1CP ═════════════ */
  1: {
    1: {
      code: "S1",
      session: "Février",
      credits: 30,
      weightsVerified: false,
      ues: [
        ue("UEF1.1", "F", 9, 11, [
          mod("FDSA", "Fundamental Data Structures and Algorithms", 5, 6, W.prog),
          mod("FARC", "Computer Architecture Fundamentals", 4, 5, W.archi),
        ]),
        ue("UEF1.2", "F", 8, 10, [
          mod("BAALG", "Basic Abstract Algebra", 3, 4, W.math),
          mod("SRVC", "Single Real Variable Functions and Differential Calculus", 5, 6, W.math),
        ]),
        ue("UEM1.1", "M", 3, 4, [
          mod("BELEC", "Basic Electronics 1", 3, 4, W.elec),
        ]),
        ue("UED1.1", "D", 2, 2, [
          mod("DAIL", "Digital and AI Literacy", 2, 2, W.disc),
        ]),
        ue("UET1.1", "T", 3, 3, [
          mod("AWPS", "Academic Writing and Public Speaking", 2, 2, W.lang),
          mod("HYS", "History of Algeria", 1, 1, W.disc),
        ]),
      ],
    },
    2: {
      code: "S2",
      session: "Juin",
      credits: 30,
      weightsVerified: false,
      ues: [
        ue("UEF2.1", "F", 9, 10, [
          mod("ADDS", "Advanced Data Structures", 5, 6, W.prog),
          mod("ASSL", "Assembly Language", 2, 3, W.progCC),
          mod("FLIN", "Linux System Foundations", 2, 1, W.progCC),
        ]),
        ue("UEF2.2", "F", 9, 10, [
          mod("LALG1", "Linear Algebra 1", 4, 4, W.math),
          mod("OFIC", "One Real Variable Functions and Integral Calculus", 5, 6, W.math),
        ]),
        ue("UEM2.1", "M", 3, 4, [
          mod("ELEC", "Basic Electronics 2", 3, 4, W.elec),
        ]),
        ue("UET2.1", "T", 5, 5, [
          mod("AAWPS", "Advanced Academic Writing and Speaking", 2, 2, W.lang),
          mod("IORGA", "Introduction to Organisations", 2, 2, W.disc),
          mod("CITOY", "Citizenship", 1, 1, W.disc),
        ]),
        ue("UED2.1", "D", 2, 1, [
          mod("DECO", "Digital Economy", 2, 1, W.disc),
        ]),
      ],
    },
  },

  /* ═════════════ 2CP ═════════════ */
  2: {
    1: {
      code: "S3",
      session: "Février",
      credits: 30,
      weightsVerified: false,
      ues: [
        ue("UEF3.1", "F", 12, 12, [
          mod("OOP", "Object Oriented Programming", 4, 4, W.prog),
          mod("CAD", "Computer Architecture Design", 4, 4, W.archi),
          mod("FSEDS", "File Structures and External Data Structures", 4, 4, W.prog),
        ]),
        ue("UEF3.2", "F", 12, 13, [
          mod("LALG2", "Linear Algebra 2", 3, 3, W.math),
          mod("SFSV", "Series and Functions of Several Variables", 5, 6, W.math),
          mod("PRDS", "Probability and Descriptive Statistics", 4, 4, W.mathCC),
        ]),
        ue("UEM3.1", "M", 3, 2, [
          mod("DACE", "Data Acquisition and Communication Electronics", 3, 2, W.elec),
        ]),
        ue("UET3.1", "T", 2, 2, [
          mod("CSMIL", "Communication Skills, Media and Information Literacy", 2, 2, W.lang),
        ]),
        ue("UED3.1", "D", 2, 1, [
          mod("WKIM", "Workplace Immersion", 2, 1, W.project),
        ]),
      ],
    },
    2: {
      code: "S4",
      session: "Juin",
      credits: 30,
      weightsVerified: false,
      ues: [
        ue("UEF4.1", "F", 6, 6, [
          mod("FDBA", "Databases: Fundamentals", 3, 3, W.prog),
          mod("INSF", "Information Systems Fundamentals", 3, 3, W.mathCC),
        ]),
        ue("UEF4.2", "F", 11, 14, [
          mod("IOMF", "Integral and Optimisation of Multivariable Functions", 5, 6, W.math),
          mod("MATL", "Mathematical Logic", 3, 4, W.mathCC),
          mod("ECIS", "Elements of Convergence and Inferential Statistics", 3, 4, W.math),
        ]),
        ue("UEM4.1", "M", 3, 4, [
          mod("GALO", "Graph Algorithms and Linear Optimization", 3, 4, W.mathCC),
        ]),
        ue("UEM4.2", "M", 3, 3, [
          mod("TPROJ", "Technical Project", 3, 3, W.project),
        ]),
        ue("UET4.1", "T", 2, 2, [
          mod("CSCE", "Communication Skills for Career Entry", 2, 2, W.lang),
        ]),
        ue("UED4.1", "D", 2, 1, [
          mod("ENTI", "Entrepreneurship Initiation", 2, 1, W.disc),
        ]),
      ],
    },
  },

  /* ═════════════ 1CS ═════════════ */
  3: {
    1: {
      code: "S1",
      session: "Février",
      weightsVerified: true,
      ues: [
        ue("UEF1.1.1", "F", 9, undefined, [
          mod("SYS1", "Systèmes d'exploitation 1", 5, undefined, [["TP", 20], ["CI", 40], ["CF", 40]]),
          mod("RES1", "Réseaux 1", 4, undefined, [["TP", 10], ["CC", 5], ["CI", 40], ["CF", 45]]),
        ]),
        ue("UEM1.1", "M", 10, undefined, [
          mod("ANUM", "Analyse Numérique", 4, undefined, [["CI", 50], ["CF", 50]]),
          mod("RO", "Recherche Opérationnelle : graphes et algorithmes", 3, undefined, [["CC", 10], ["CI", 40], ["CF", 50]]),
          mod("ORG", "Analyse des organisations", 3, undefined, [["CC", 30], ["CI", 30], ["CF", 40]]),
        ]),
        ue("UET1.1", "T", 2, undefined, [
          mod("LANG1", "Langue anglaise 1", 2, undefined, [["CC", 33], ["CI", 33], ["CF", 34]]),
        ]),
        ue("UEF1.1.2", "F", 9, undefined, [
          mod("IGL", "Introduction au génie logiciel", 5, undefined, [["TP", 14.29], ["CC", 14.29], ["CI", 28.57], ["CF", 42.85]]),
          mod("THP", "Théorie des langages de programmation et applications", 4, undefined, [["CC", 20], ["CC", 40], ["CF", 40]]),
        ]),
      ],
    },
    2: {
      code: "S2",
      session: "Juin",
      weightsVerified: false,
      ues: [
        ue("UEF1.2.2", "F", 10, undefined, [
          mod("MCSI", "Méthodologies d'analyse et conception de systèmes d'information", 5, undefined, W.mathCC),
          mod("BDD", "Bases de données", 5, undefined, W.prog),
        ]),
        ue("UEM1.2", "M", 7, undefined, [
          mod("SEC", "Introduction à la sécurité informatique", 1, undefined, W.lang),
          mod("CPROJ", "Conduite de projets", 3, undefined, [["CC", 30], ["CI", 30], ["CF", 40]]),
          mod("PROJ", "Projet", 3, undefined, W.project),
        ]),
        ue("UET1.2", "T", 2, undefined, [
          mod("LANG2", "Langue anglaise 2", 2, undefined, W.langCI),
        ]),
        ue("UEF1.2.1", "F", 11, undefined, [
          mod("ARCH", "Architecture", 4, undefined, W.prog),
          mod("SYS2", "Système d'exploitation 2", 4, undefined, [["TP", 20], ["CI", 40], ["CF", 40]]),
          mod("RES2", "Réseaux 2", 3, undefined, [["TP", 10], ["CC", 5], ["CI", 40], ["CF", 45]]),
        ]),
      ],
    },
  },
}

// ── Helpers ──────────────────────────────────────────────────────
export const getLevel = (year) => levels.find((l) => l.id === Number(year)) ?? null

export const getSemester = (year, semester) =>
  coursesData[Number(year)]?.[Number(semester)] ?? null

/** Liste à plat des modules d'un semestre, chacun annoté avec son UE. */
export const getModules = (year, semester) =>
  (getSemester(year, semester)?.ues ?? []).flatMap((u) =>
    u.modules.map((m) => ({ ...m, ue: u.code, ueType: u.type }))
  )

/** Libellé lisible, ex. « 2CP · S3 ». */
export const getPeriodLabel = (year, semester) => {
  const level = getLevel(year)
  const sem = getSemester(year, semester)
  return `${level?.code ?? `Année ${year}`} · ${sem?.code ?? `Semestre ${semester}`}`
}

/** Statistiques globales (page d'accueil). */
export const getCatalogStats = () => {
  const available = levels.filter((l) => l.available)
  const semesters = available.flatMap((l) => Object.values(coursesData[l.id] ?? {}))
  const modules = semesters.reduce((n, s) => n + s.ues.reduce((k, u) => k + u.modules.length, 0), 0)
  return { levels: available.length, semesters: semesters.length, modules }
}
