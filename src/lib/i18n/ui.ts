import type { IssueArea } from "../directory/types";
import type { Lang } from "./messages";

/**
 * Words used on the website's step-by-step screens. Same review rules as
 * messages.ts: plain language first, then community-reviewed translation.
 */
type Ui = {
  tagline: string;
  langName: string;
  otherLang: Lang;
  welcomeTitle: string;
  welcomeBody: string;
  trustFree: string;
  trustPrivate: string;
  trustNotLawyer: string;
  start: string;
  howTitle: string;
  topicsTitle: string;
  topicsNotSure: string;
  topicsNotSureHint: string;
  howSteps: [string, string][];
  stepOf: (n: number, total: number) => string;
  back: string;
  continue: string;
  safetyTitle: string;
  safetyDanger: string;
  safetyDangerHint: string;
  safetyCourt: string;
  safetyCourtHint: string;
  safetyNo: string;
  safetyUnsure: string;
  dangerTitle: string;
  dangerBody: string;
  courtTitle: string;
  courtBody: string;
  courtInBuilding: string;
  keepGoing: string;
  issueTitle: string;
  issues: Record<IssueArea | "other", { label: string; hint: string }>;
  describeLabel: string;
  describePlaceholder: string;
  outOfScopeTitle: string;
  outOfScopeBody: string;
  zipTitle: string;
  zipLabel: string;
  zipHint: string;
  skip: string;
  zipInvalid: string;
  zipNotBrooklyn: string;
  resultsTitle: (n: number, issue: string) => string;
  noResultsTitle: string;
  noResultsBody: string;
  referralNote: string;
  callNow: string;
  directions: string;
  source: string;
  phoneChecked: (date: string) => string;
  notPhoneChecked: (date: string) => string;
  orgConfirmed: (date: string) => string;
  notAccepting: string;
  waitlist: string;
  feedbackQ: string;
  yes: string;
  no: string;
  feedbackWhy: string;
  reasons: Record<"wrong_number" | "no_answer" | "couldnt_help" | "other", string>;
  feedbackThanks: string;
  mayBeOld: string;
  hours: string;
  showMore: string;
  startOver: string;
  needPerson: string;
  loading: string;
  error: string;
  reportProblem: string;
  helpsWithTitle: string;
  whoTitle: string;
  languagesLabel: string;
  kinds: Record<"legal_aid" | "hotline" | "info_center", string>;
  allCategories: string;
  searchLabel: string;
  searchPlaceholder: string;
  searchGo: string;
  searchNoMatch: string;
  prepTitle: string;
  prepNote: string;
  prepSources: string;
  readAloud: string;
  stopReading: string;
  hoursNote: string;
};

const en: Ui = {
  tagline: "Free · private · not a lawyer",
  langName: "English",
  otherLang: "es",
  welcomeTitle: "Find free legal help in Brooklyn",
  welcomeBody: "Answer 3 quick questions and get places to call. Every one shows where the information came from and when it was last checked.",
  trustFree: "Free to use",
  trustPrivate: "We don't save your answers",
  trustNotLawyer: "An automated guide, not a lawyer",
  start: "Get started",
  topicsTitle: "What we can help with",
  topicsNotSure: "Not sure?",
  topicsNotSureHint: "Start here and describe it",
  howTitle: "How it works",
  howSteps: [
    ["Tell us what's going on", "Pick your problem. No names, no account."],
    ["Get places to call", "Free legal help, each with its source and the date it was checked."],
    ["Call or get directions", "One tap to call. Not sure? Call 311 for a person."],
  ],
  stepOf: (n, t) => `Step ${n} of ${t}`,
  back: "Back",
  continue: "Continue",
  safetyTitle: "First, is anyone in danger, or is your court date soon?",
  safetyDanger: "Someone is in danger",
  safetyDangerHint: "Right now",
  safetyCourt: "Court in 2 days or less",
  safetyCourtHint: "Housing or other court",
  safetyNo: "No",
  safetyUnsure: "Not sure",
  dangerTitle: "Call 911 now",
  dangerBody: "If anyone is in danger, call 911. You can come back to this page anytime.",
  courtTitle: "Call Right to Counsel today",
  courtBody: "Tenants facing eviction in NYC Housing Court may get a free lawyer, whatever their immigration status. Mon–Fri, 9am–5pm.",
  courtInBuilding: "Already at the courthouse? Ask the clerk about a free lawyer.",
  keepGoing: "Keep going",
  issueTitle: "What do you need help with?",
  issues: {
    housing: { label: "Housing", hint: "Eviction, repairs, landlord" },
    benefits: { label: "Benefits", hint: "SNAP, cash help, Medicaid" },
    work: { label: "Work & jobs", hint: "Unpaid wages, firing, workplace rights" },
    debt: { label: "Money & debt", hint: "Debt collectors, bankruptcy" },
    immigration: { label: "Immigration", hint: "Nonprofit help only" },
    other: { label: "Something else", hint: "Describe it in your own words" },
  },
  describeLabel: "Tell us in a few words",
  describePlaceholder: "For example: my landlord won't fix the heat",
  outOfScopeTitle: "This guide can't help with that yet",
  outOfScopeBody: "It covers housing, benefits, work, money and debt problems, and immigration help in Brooklyn. For other help, call 311 or search the free directory at LawHelpNY.",
  zipTitle: "What's your ZIP code?",
  zipLabel: "Brooklyn ZIP code",
  zipHint: "We use it to show places near you. It isn't saved.",
  skip: "Skip",
  zipInvalid: "Please enter 5 digits, or skip.",
  zipNotBrooklyn: "That ZIP isn't in Brooklyn, so we'll show options open to all of NYC.",
  resultsTitle: (n, issue) => (n === 1 ? `1 place that can help with ${issue.toLowerCase()}` : `${n} places that can help with ${issue.toLowerCase()}`),
  noResultsTitle: "No checked listings yet",
  noResultsBody: "We don't have a checked listing for this yet, and we won't guess. Call 311 and ask for free legal help.",
  referralNote: "A referral isn't a promise they can take your case.",
  callNow: "Call now",
  directions: "Directions",
  source: "Source",
  phoneChecked: (d) => `Phone-checked ${d}`,
  notPhoneChecked: (d) => `From official listing ${d} · not yet phone-checked`,
  orgConfirmed: (d) => `Confirmed by the organization ${d}`,
  notAccepting: "Not taking new clients right now",
  waitlist: "Waitlist for new clients",
  feedbackQ: "Was this helpful?",
  yes: "Yes",
  no: "No",
  feedbackWhy: "What went wrong?",
  reasons: { wrong_number: "Wrong number", no_answer: "Couldn't get through", couldnt_help: "They couldn't help", other: "Something else" },
  feedbackThanks: "Thank you. This helps keep the list accurate. Nothing about you is saved.",
  mayBeOld: "May be out of date",
  hours: "Hours",
  showMore: "Show more places",
  startOver: "Start over",
  needPerson: "Need a person? Call 311 and ask for free legal help.",
  loading: "Finding places…",
  error: "Something went wrong. Please try again, or call 311.",
  reportProblem: "Report a problem",
  helpsWithTitle: "What they help with",
  whoTitle: "Who can get help",
  languagesLabel: "Languages",
  kinds: { legal_aid: "Free lawyers", hotline: "City hotline", info_center: "Legal information, not lawyers" },
  allCategories: "All",
  searchLabel: "Or tell us what's going on",
  searchPlaceholder: "For example: my landlord changed the locks",
  searchGo: "Find help",
  searchNoMatch: "We couldn't tell which kind of help you need. Please pick one below.",
  prepTitle: "What to have ready when you call",
  prepNote: "General information, not legal advice. Bring what you have; it's OK if you don't have everything.",
  prepSources: "From",
  readAloud: "Read aloud",
  stopReading: "Stop reading",
  hoursNote: "Based on regular hours. Holidays may differ.",
};

const es: Ui = {
  tagline: "Gratis · privado · no es un abogado",
  langName: "Español",
  otherLang: "en",
  welcomeTitle: "Encuentre ayuda legal gratis en Brooklyn",
  welcomeBody: "Responda 3 preguntas rápidas y reciba lugares a donde llamar. Cada uno muestra de dónde viene la información y cuándo se verificó.",
  trustFree: "Gratis",
  trustPrivate: "No guardamos sus respuestas",
  trustNotLawyer: "Una guía automática, no un abogado",
  start: "Empezar",
  topicsTitle: "Con qué podemos ayudar",
  topicsNotSure: "¿No está seguro/a?",
  topicsNotSureHint: "Empiece aquí y descríbalo",
  howTitle: "Cómo funciona",
  howSteps: [
    ["Cuéntenos qué pasa", "Elija su problema. Sin nombres, sin cuenta."],
    ["Reciba lugares a donde llamar", "Ayuda legal gratis, cada uno con su fuente y la fecha en que se verificó."],
    ["Llame o vea cómo llegar", "Un toque para llamar. ¿No está seguro/a? Llame al 311 para hablar con una persona."],
  ],
  stepOf: (n, t) => `Paso ${n} de ${t}`,
  back: "Atrás",
  continue: "Continuar",
  safetyTitle: "Primero, ¿alguien está en peligro, o tiene corte pronto?",
  safetyDanger: "Alguien está en peligro",
  safetyDangerHint: "Ahora mismo",
  safetyCourt: "Corte en 2 días o menos",
  safetyCourtHint: "Corte de vivienda u otra",
  safetyNo: "No",
  safetyUnsure: "No estoy seguro/a",
  dangerTitle: "Llame al 911 ahora",
  dangerBody: "Si alguien está en peligro, llame al 911. Puede volver a esta página cuando quiera.",
  courtTitle: "Llame hoy a Derecho a Abogado",
  courtBody: "Los inquilinos con un caso de desalojo en la Corte de Vivienda de NYC pueden recibir un abogado gratis, sin importar su estatus migratorio. Lunes a viernes, 9am–5pm.",
  courtInBuilding: "¿Ya está en la corte? Pregunte al secretario por un abogado gratis.",
  keepGoing: "Seguir",
  issueTitle: "¿Con qué necesita ayuda?",
  issues: {
    housing: { label: "Vivienda", hint: "Desalojo, reparaciones, casero" },
    benefits: { label: "Beneficios", hint: "SNAP, asistencia, Medicaid" },
    work: { label: "Trabajo y empleo", hint: "Salarios no pagados, despidos, derechos" },
    debt: { label: "Dinero y deudas", hint: "Cobradores, bancarrota" },
    immigration: { label: "Inmigración", hint: "Solo organizaciones sin fines de lucro" },
    other: { label: "Otra cosa", hint: "Descríbalo en sus palabras" },
  },
  describeLabel: "Cuéntenos en pocas palabras",
  describePlaceholder: "Por ejemplo: mi casero no arregla la calefacción",
  outOfScopeTitle: "Esta guía todavía no cubre eso",
  outOfScopeBody: "Cubre vivienda, beneficios, trabajo, dinero y deudas, y ayuda de inmigración en Brooklyn. Para otra ayuda, llame al 311 o busque en LawHelpNY.",
  zipTitle: "¿Cuál es su código postal?",
  zipLabel: "Código postal de Brooklyn",
  zipHint: "Lo usamos para mostrar lugares cerca. No se guarda.",
  skip: "Omitir",
  zipInvalid: "Escriba 5 dígitos, u omita este paso.",
  zipNotBrooklyn: "Ese código no es de Brooklyn, así que mostraremos opciones para toda la ciudad.",
  resultsTitle: (n, issue) => (n === 1 ? `1 lugar que puede ayudar con ${issue.toLowerCase()}` : `${n} lugares que pueden ayudar con ${issue.toLowerCase()}`),
  noResultsTitle: "Todavía no hay listados verificados",
  noResultsBody: "Todavía no tenemos un listado verificado para esto, y no vamos a adivinar. Llame al 311 y pida ayuda legal gratis.",
  referralNote: "Un referido no garantiza que puedan tomar su caso.",
  callNow: "Llamar",
  directions: "Cómo llegar",
  source: "Fuente",
  phoneChecked: (d) => `Verificado por teléfono ${d}`,
  notPhoneChecked: (d) => `Del listado oficial ${d} · aún no verificado por teléfono`,
  orgConfirmed: (d) => `Confirmado por la organización ${d}`,
  notAccepting: "No acepta clientes nuevos por ahora",
  waitlist: "Lista de espera para clientes nuevos",
  feedbackQ: "¿Le fue útil?",
  yes: "Sí",
  no: "No",
  feedbackWhy: "¿Qué pasó?",
  reasons: { wrong_number: "Número equivocado", no_answer: "No pude comunicarme", couldnt_help: "No pudieron ayudar", other: "Otra cosa" },
  feedbackThanks: "Gracias. Esto ayuda a mantener la lista correcta. No se guarda nada sobre usted.",
  mayBeOld: "Puede estar desactualizado",
  hours: "Horario",
  showMore: "Ver más lugares",
  startOver: "Empezar de nuevo",
  needPerson: "¿Necesita una persona? Llame al 311 y pida ayuda legal gratis.",
  loading: "Buscando lugares…",
  error: "Algo salió mal. Intente de nuevo, o llame al 311.",
  reportProblem: "Reportar un problema",
  helpsWithTitle: "Con qué ayudan",
  whoTitle: "Quién puede recibir ayuda",
  languagesLabel: "Idiomas",
  kinds: { legal_aid: "Abogados gratis", hotline: "Línea de la ciudad", info_center: "Información legal, no abogados" },
  allCategories: "Todos",
  searchLabel: "O cuéntenos qué está pasando",
  searchPlaceholder: "Por ejemplo: mi casero cambió la cerradura",
  searchGo: "Buscar ayuda",
  searchNoMatch: "No pudimos saber qué tipo de ayuda necesita. Elija una abajo.",
  prepTitle: "Qué tener listo cuando llame",
  prepNote: "Información general, no consejo legal. Traiga lo que tenga; está bien si no tiene todo.",
  prepSources: "Fuente",
  readAloud: "Leer en voz alta",
  stopReading: "Dejar de leer",
  hoursNote: "Según el horario regular. Los días feriados pueden ser diferentes.",
};

export const UI: Record<Lang, Ui> = { en, es };
