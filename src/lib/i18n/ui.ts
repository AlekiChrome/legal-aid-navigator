import type { IssueArea } from "../directory/types";
import type { Lang } from "./messages";

/**
 * Words used on the website's step-by-step screens. Same review rules as
 * messages.ts: plain language first, then community-reviewed translation.
 */
type Ui = {
  tagline: string;
  langName: string;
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
  moreDetails: string;
  moreHelps: (n: number) => string;
  checkedFrom: (host: string, date: string) => string;
  unverifiedExplain: (date: string) => string;
  resultsFilterLabel: string;
  filterOpenNow: string;
  filterLawyers: string;
  filterInfo: string;
  filterNone: string;
  clearFilters: string;
  shareTitle: (issue: string) => string;
  shareBtn: string;
  textMe: string;
  printBtn: string;
  copied: string;
  shareNote: string;
  shareFooter: string;
};

const en: Ui = {
  tagline: "Free · private · not a lawyer",
  langName: "English",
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
  moreDetails: "More details",
  moreHelps: (n) => `+${n} more`,
  checkedFrom: (host, date) => `${host} · checked ${date}`,
  unverifiedExplain: (date) => `Taken from the organization's official page on ${date}. Not phone-checked yet.`,
  resultsFilterLabel: "Filter results",
  filterOpenNow: "Open now",
  filterLawyers: "Free lawyers",
  filterInfo: "Hotlines & info",
  filterNone: "Nothing matches these filters right now.",
  clearFilters: "Show all",
  shareTitle: (issue) => `Free legal help in Brooklyn: ${issue}`,
  shareBtn: "Share",
  textMe: "Text it to me",
  printBtn: "Print",
  copied: "Copied. Paste it anywhere.",
  shareNote: "Save this list for later. Nothing is saved on our side.",
  shareFooter: "Not legal advice. In danger? Call 911. City help: 311.",
};

const es: Ui = {
  tagline: "Gratis · privado · no es un abogado",
  langName: "Español",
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
  moreDetails: "Más detalles",
  moreHelps: (n) => `+${n} más`,
  checkedFrom: (host, date) => `${host} · revisado ${date}`,
  unverifiedExplain: (date) => `Tomado de la página oficial de la organización el ${date}. Aún no verificado por teléfono.`,
  resultsFilterLabel: "Filtrar resultados",
  filterOpenNow: "Abierto ahora",
  filterLawyers: "Abogados gratis",
  filterInfo: "Líneas y orientación",
  filterNone: "Nada coincide con estos filtros ahora mismo.",
  clearFilters: "Ver todo",
  shareTitle: (issue) => `Ayuda legal gratis en Brooklyn: ${issue}`,
  shareBtn: "Compartir",
  textMe: "Enviármelo por texto",
  printBtn: "Imprimir",
  copied: "Copiado. Péguelo donde quiera.",
  shareNote: "Guarde esta lista para después. Nosotros no guardamos nada.",
  shareFooter: "No es consejo legal. ¿En peligro? Llame al 911. Ayuda de la ciudad: 311.",
};

/** Simplified Chinese. Drafted for review: see docs/CONTENT_REVIEW.md. */
const zh: Ui = {
  tagline: "免费 · 保护隐私 · 不是律师",
  langName: "中文",
  welcomeTitle: "在布鲁克林找免费法律帮助",
  welcomeBody: "回答 3 个简单问题，就能得到可以打电话求助的地方。每一条都写明信息来源和最近核实的日期。",
  trustFree: "免费使用",
  trustPrivate: "我们不保存您的回答",
  trustNotLawyer: "自动指南，不是律师",
  start: "开始",
  topicsTitle: "我们可以帮助的问题",
  topicsNotSure: "不确定？",
  topicsNotSureHint: "从这里开始，说说您的情况",
  howTitle: "使用方法",
  howSteps: [
    ["告诉我们发生了什么", "选择您的问题。不用留名字，不用注册。"],
    ["得到可以求助的地方", "免费法律帮助，每一条都有来源和核实日期。"],
    ["打电话或查看路线", "一键拨打。不确定？拨打 311 找真人帮忙。"],
  ],
  stepOf: (n, t) => `第 ${n} 步，共 ${t} 步`,
  back: "返回",
  continue: "继续",
  safetyTitle: "首先，现在有人有危险吗？或者您很快要出庭吗？",
  safetyDanger: "有人有危险",
  safetyDangerHint: "就在现在",
  safetyCourt: "2 天内要出庭",
  safetyCourtHint: "住房法庭或其他法庭",
  safetyNo: "没有",
  safetyUnsure: "不确定",
  dangerTitle: "请立即拨打 911",
  dangerBody: "如果有人有危险，请拨打 911。之后随时可以回到这个页面。",
  courtTitle: "今天就打“律师权利”热线",
  courtBody: "在纽约市住房法庭面临驱逐的租客，无论移民身份如何，都可能获得免费律师。周一至周五，上午 9 点至下午 5 点。",
  courtInBuilding: "已经在法院了？请向书记员询问免费律师。",
  keepGoing: "继续",
  issueTitle: "您需要哪方面的帮助？",
  issues: {
    housing: { label: "住房", hint: "驱逐、维修、房东" },
    benefits: { label: "福利", hint: "SNAP 食品券、现金援助、Medicaid" },
    work: { label: "工作", hint: "欠薪、被解雇、工作权益" },
    debt: { label: "钱和债务", hint: "讨债、破产" },
    immigration: { label: "移民", hint: "只推荐非营利机构" },
    other: { label: "其他", hint: "用您自己的话说说" },
  },
  describeLabel: "用几句话告诉我们",
  describePlaceholder: "例如：房东不修暖气",
  outOfScopeTitle: "本指南暂时还不能帮助这个问题",
  outOfScopeBody: "本指南提供布鲁克林的住房、福利、工作、钱和债务，以及移民方面的帮助。其他问题请拨打 311，或在 LawHelpNY 查找免费法律服务。",
  zipTitle: "您的邮政编码是多少？",
  zipLabel: "布鲁克林邮政编码（ZIP）",
  zipHint: "用来显示您附近的地方。不会被保存。",
  skip: "跳过",
  zipInvalid: "请输入 5 位数字，或跳过。",
  zipNotBrooklyn: "这个邮政编码不在布鲁克林，我们会显示全纽约市都可以使用的服务。",
  resultsTitle: (n, issue) => `${n} 个可以帮助解决${issue}问题的地方`,
  noResultsTitle: "还没有核实过的服务",
  noResultsBody: "这方面我们还没有核实过的服务，我们不会乱猜。请拨打 311 寻求免费法律帮助。",
  referralNote: "转介不代表对方一定能接您的案子。",
  callNow: "立即拨打",
  directions: "路线",
  source: "来源",
  phoneChecked: (d) => `${d} 电话核实`,
  notPhoneChecked: (d) => `来自官方信息 ${d} · 尚未电话核实`,
  orgConfirmed: (d) => `${d} 由机构确认`,
  notAccepting: "目前不接收新客户",
  waitlist: "新客户需排队等候",
  feedbackQ: "这些信息有帮助吗？",
  yes: "有",
  no: "没有",
  feedbackWhy: "出了什么问题？",
  reasons: { wrong_number: "电话号码不对", no_answer: "打不通", couldnt_help: "他们帮不了", other: "其他" },
  feedbackThanks: "谢谢。这能帮助我们保持信息准确。我们不会保存任何关于您的信息。",
  mayBeOld: "信息可能已过时",
  hours: "营业时间",
  showMore: "显示更多地方",
  startOver: "重新开始",
  needPerson: "需要真人帮忙？请拨打 311 寻求免费法律帮助。",
  loading: "正在查找…",
  error: "出了点问题。请再试一次，或拨打 311。",
  reportProblem: "报告问题",
  helpsWithTitle: "可以帮助什么",
  whoTitle: "谁可以获得帮助",
  languagesLabel: "语言",
  kinds: { legal_aid: "免费律师", hotline: "市政热线", info_center: "法律信息（不是律师）" },
  allCategories: "全部",
  searchLabel: "或者告诉我们发生了什么",
  searchPlaceholder: "例如：房东换了门锁",
  searchGo: "查找帮助",
  searchNoMatch: "我们没能判断您需要哪种帮助。请在下面选择一项。",
  prepTitle: "打电话前请准备",
  prepNote: "这是一般信息，不是法律意见。有什么就带什么，没有全部也没关系。",
  prepSources: "来源",
  readAloud: "朗读",
  stopReading: "停止朗读",
  hoursNote: "按平常营业时间计算。节假日可能不同。",
  moreDetails: "更多详情",
  moreHelps: (n) => `还有 ${n} 项`,
  checkedFrom: (host, date) => `${host} · ${date} 核对`,
  unverifiedExplain: (date) => `${date} 取自该机构官方网站。尚未电话核实。`,
  resultsFilterLabel: "筛选结果",
  filterOpenNow: "营业中",
  filterLawyers: "免费律师",
  filterInfo: "热线和信息",
  filterNone: "目前没有符合筛选条件的结果。",
  clearFilters: "显示全部",
  shareTitle: (issue) => `布鲁克林免费法律帮助：${issue}`,
  shareBtn: "分享",
  textMe: "发短信给自己",
  printBtn: "打印",
  copied: "已复制，可以粘贴到任何地方。",
  shareNote: "保存这个列表以后用。我们不会保存任何内容。",
  shareFooter: "这不是法律意见。有危险请拨打 911。市政帮助：311。",
};

export const UI: Record<Lang, Ui> = { en, es, zh };
