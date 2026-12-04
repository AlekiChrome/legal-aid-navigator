/**
 * Every message a resident can receive lives here, written once in plain
 * English and translated. Nothing a resident reads is generated on the fly.
 *
 * Review status matters: a translation isn't "live" until a fluent community
 * reviewer and the partner attorney have approved it. See docs/CONTENT_REVIEW.md.
 */
export const LANGS = ["en", "es", "zh"] as const;
export type Lang = (typeof LANGS)[number];

export const REVIEW_STATUS: Record<Lang, { reviewedBy: string | null; reviewedOn: string | null }> = {
  en: { reviewedBy: null, reviewedOn: null },
  es: { reviewedBy: null, reviewedOn: null },
  /** Simplified Chinese, drafted for review. Needs a fluent community reviewer before launch. */
  zh: { reviewedBy: null, reviewedOn: null },
};

type Msg = {
  languageMenu: string;
  welcome: string;
  safety: string;
  emergency: string;
  courtSoon: string;
  issueMenu: string;
  issueUnclear: string;
  outOfScope: string;
  zipAsk: string;
  zipNotBrooklyn: string;
  zipInvalid: string;
  resultsIntro: (count: number) => string;
  noResults: string;
  resultsFooter: (hasMore: boolean) => string;
  readyIntro: string;
  readyNote: string;
  noMore: string;
  call: (lines: string) => string;
  live: string;
  stopped: string;
  doneHint: string;
  openNowIntro: string;
  hoursUnknown: string;
  otherLanguage: string;
  checkedPhone: (date: string) => string;
  checkedPage: (date: string) => string;
  checkedOrg: (date: string) => string;
  notAccepting: string;
  waitlist: string;
  agingWarning: string;
  hours: string;
  callLabel: string;
  source: string;
  helpsWith: string;
  who: string;
  kinds: Record<"legal_aid" | "hotline" | "info_center", string>;
};

const en: Msg = {
  languageMenu:
    "Brooklyn Legal Aid Navigator. Reply 1 for English.\nNavegador de Ayuda Legal de Brooklyn. Responda 2 para español.\n布鲁克林法律援助导航。中文请回复 3。",
  welcome:
    "Hi. I'm an automated guide, not a lawyer. I help you find free legal help in Brooklyn. I don't save your messages. Reply STOP anytime.",
  safety:
    "First: is anyone in danger right now, or is your court date in the next 2 days?\n1 Yes, someone is in danger\n2 Yes, court in 2 days or less\n3 No\n4 Not sure",
  emergency: "If anyone is in danger, call 911 now. You can come back here anytime by texting MENU.",
  courtSoon:
    "With court in the next 2 days, call the Right to Counsel line now: (718) 557-1379 or (212) 962-4795, Mon-Fri 9am-5pm. If you are already in the courthouse, ask the clerk about a free lawyer.",
  issueMenu:
    "What do you need help with?\n1 Housing (eviction, repairs, landlord)\n2 Benefits (SNAP, cash assistance, Medicaid)\n3 Work & jobs (unpaid wages, firing)\n4 Money & debt (debt collectors, bankruptcy)\n5 Immigration\n6 Something else",
  issueUnclear: "Sorry, I didn't catch that. Reply with a number from 1 to 6.",
  outOfScope:
    "This guide covers housing, benefits, work, money and debt problems, and immigration help in Brooklyn. For other help, call 311 or search the free legal directory at lawhelpny.org.",
  zipAsk: "What's your Brooklyn ZIP code? Reply SKIP to skip.",
  zipNotBrooklyn: "That ZIP isn't in Brooklyn. This guide covers Brooklyn only, so here are options open to all of NYC.",
  zipInvalid: "Please reply with a 5-digit ZIP code, or SKIP.",
  resultsIntro: (n) => (n === 1 ? "Here is a place that can help:" : `Here are ${n} places that can help:`),
  noResults:
    "I don't have a checked listing for that yet, and I won't guess. Call 311 and ask for free legal help, or reply MENU to try another topic.",
  resultsFooter: (more) =>
    `${more ? "Reply MORE for more options. " : ""}Reply READY for what to have ready when you call, CALL for help calling, MENU to start over, or STOP to end. A referral isn't a promise they can take your case.`,
  readyIntro: "What to have ready when you call:",
  readyNote: "General information, not legal advice. Bring what you have.",
  noMore: "That's every checked listing I have for this. Reply MENU to start over.",
  call: (lines) => `Call them directly:\n${lines}\nIf no one answers, call 311 and ask for free legal help.`,
  live: "Live navigators aren't available yet in this pilot. For now, call 311 and ask for free legal help.",
  stopped: "You're unsubscribed. Text MENU anytime to start again.",
  doneHint: "Reply MENU to start over, or STOP to end.",
  openNowIntro: "Right now (New York time):",
  hoursUnknown: "hours not listed, call to check",
  otherLanguage:
    "Right now this guide works in English, Spanish and Chinese. For help in another language, call 311 and ask for an interpreter. It's free.",
  checkedPhone: (d) => `Phone-checked ${d}`,
  checkedPage: (d) => `From official listing, ${d}. Not yet phone-checked`,
  checkedOrg: (d) => `Confirmed by the organization ${d}`,
  notAccepting: "Not taking new clients right now",
  waitlist: "Waitlist for new clients",
  agingWarning: "May be out of date",
  hours: "Hours",
  callLabel: "Call",
  source: "Source",
  helpsWith: "Helps with",
  who: "Who",
  kinds: { legal_aid: "Free lawyers", hotline: "City hotline", info_center: "Legal information, not lawyers" },
};

const es: Msg = {
  languageMenu: en.languageMenu,
  welcome:
    "Hola. Soy una guía automática, no un abogado. Le ayudo a encontrar ayuda legal gratis en Brooklyn. No guardo sus mensajes. Responda PARAR cuando quiera.",
  safety:
    "Primero: ¿alguien está en peligro ahora, o su cita en la corte es en los próximos 2 días?\n1 Sí, alguien está en peligro\n2 Sí, corte en 2 días o menos\n3 No\n4 No estoy seguro/a",
  emergency: "Si alguien está en peligro, llame al 911 ahora. Puede volver aquí cuando quiera enviando MENU.",
  courtSoon:
    "Con corte en los próximos 2 días, llame ahora a la línea de Derecho a Abogado: (718) 557-1379 o (212) 962-4795, lunes a viernes de 9am a 5pm. Si ya está en la corte, pregunte al secretario por un abogado gratis.",
  issueMenu:
    "¿Con qué necesita ayuda?\n1 Vivienda (desalojo, reparaciones, casero)\n2 Beneficios (SNAP, asistencia en efectivo, Medicaid)\n3 Trabajo y empleo (salarios no pagados, despidos)\n4 Dinero y deudas (cobradores, bancarrota)\n5 Inmigración\n6 Otra cosa",
  issueUnclear: "Perdón, no entendí. Responda con un número del 1 al 6.",
  outOfScope:
    "Esta guía cubre vivienda, beneficios, trabajo, dinero y deudas, y ayuda de inmigración en Brooklyn. Para otra ayuda, llame al 311 o busque en lawhelpny.org.",
  zipAsk: "¿Cuál es su código postal de Brooklyn? Responda SALTAR para omitir.",
  zipNotBrooklyn: "Ese código postal no es de Brooklyn. Esta guía solo cubre Brooklyn, así que aquí hay opciones para toda la ciudad.",
  zipInvalid: "Responda con un código postal de 5 dígitos, o SALTAR.",
  resultsIntro: (n) => (n === 1 ? "Aquí hay un lugar que puede ayudar:" : `Aquí hay ${n} lugares que pueden ayudar:`),
  noResults:
    "Todavía no tengo un listado verificado para eso, y no voy a adivinar. Llame al 311 y pida ayuda legal gratis, o responda MENU para otro tema.",
  resultsFooter: (more) =>
    `${more ? "Responda MAS para más opciones. " : ""}Responda LISTO para saber qué tener listo al llamar, LLAMAR para ayuda al llamar, MENU para empezar de nuevo, o PARAR para terminar. Un referido no garantiza que puedan tomar su caso.`,
  readyIntro: "Qué tener listo cuando llame:",
  readyNote: "Información general, no consejo legal. Traiga lo que tenga.",
  noMore: "Esos son todos los listados verificados que tengo. Responda MENU para empezar de nuevo.",
  call: (lines) => `Llame directamente:\n${lines}\nSi nadie contesta, llame al 311 y pida ayuda legal gratis.`,
  live: "Todavía no hay navegadores en vivo en este piloto. Por ahora, llame al 311 y pida ayuda legal gratis.",
  stopped: "Se canceló su suscripción. Envíe MENU cuando quiera para empezar de nuevo.",
  doneHint: "Responda MENU para empezar de nuevo, o PARAR para terminar.",
  openNowIntro: "Ahora mismo (hora de Nueva York):",
  hoursUnknown: "horario no publicado, llame para confirmar",
  otherLanguage:
    "Por ahora esta guía funciona en inglés, español y chino. Para ayuda en otro idioma, llame al 311 y pida un intérprete. Es gratis.",
  checkedPhone: (d) => `Verificado por teléfono ${d}`,
  checkedPage: (d) => `Del listado oficial, ${d}. Aún no verificado por teléfono`,
  checkedOrg: (d) => `Confirmado por la organización ${d}`,
  notAccepting: "No acepta clientes nuevos por ahora",
  waitlist: "Lista de espera para clientes nuevos",
  agingWarning: "Puede estar desactualizado",
  hours: "Horario",
  callLabel: "Llame",
  source: "Fuente",
  helpsWith: "Ayuda con",
  who: "Quién",
  kinds: { legal_aid: "Abogados gratis", hotline: "Línea de la ciudad", info_center: "Información legal, no abogados" },
};

/** Simplified Chinese. Drafted for review: see docs/CONTENT_REVIEW.md. */
const zh: Msg = {
  languageMenu: en.languageMenu,
  welcome:
    "您好。我是自动指南，不是律师。我帮您在布鲁克林找到免费法律帮助。我不会保存您的信息。随时回复“停止”即可退出。",
  safety:
    "首先：现在有人有危险吗？或者您 2 天内要出庭吗？\n1 是，有人有危险\n2 是，2 天内要出庭\n3 没有\n4 不确定",
  emergency: "如果有人有危险，请立即拨打 911。之后随时发送“菜单”就可以回到这里。",
  courtSoon:
    "如果 2 天内要出庭，请立即拨打“律师权利”（Right to Counsel）热线：(718) 557-1379 或 (212) 962-4795，周一至周五上午 9 点至下午 5 点。如果您已经在法院，请向书记员询问免费律师。",
  issueMenu:
    "您需要哪方面的帮助？\n1 住房（驱逐、维修、房东）\n2 福利（SNAP 食品券、现金援助、Medicaid 医疗补助）\n3 工作（欠薪、被解雇）\n4 钱和债务（讨债、破产）\n5 移民\n6 其他",
  issueUnclear: "抱歉，我没看懂。请回复 1 到 6 之间的数字。",
  outOfScope:
    "本指南提供布鲁克林的住房、福利、工作、钱和债务，以及移民方面的帮助。其他问题请拨打 311，或在 lawhelpny.org 查找免费法律服务。",
  zipAsk: "您在布鲁克林的邮政编码（ZIP）是多少？回复“跳过”可以跳过。",
  zipNotBrooklyn: "这个邮政编码不在布鲁克林。本指南只覆盖布鲁克林，以下是全纽约市都可以使用的服务。",
  zipInvalid: "请回复 5 位数的邮政编码，或回复“跳过”。",
  resultsIntro: (n) => `这里有 ${n} 个可以帮助您的地方：`,
  noResults:
    "这方面我还没有核实过的服务，我不会乱猜。请拨打 311 寻求免费法律帮助，或回复“菜单”选择其他问题。",
  resultsFooter: (more) =>
    `${more ? "回复“更多”查看更多选择。" : ""}回复“准备”了解打电话前要准备什么，“电话”获取电话号码，“菜单”重新开始，或“停止”结束。转介不代表对方一定能接您的案子。`,
  readyIntro: "打电话前请准备：",
  readyNote: "这是一般信息，不是法律意见。有什么就带什么。",
  noMore: "这些是我所有核实过的服务。回复“菜单”重新开始。",
  call: (lines) => `请直接打给他们：\n${lines}\n如果没人接，请拨打 311 寻求免费法律帮助。`,
  live: "本试点暂时还没有真人导航员。目前请拨打 311 寻求免费法律帮助。",
  stopped: "您已退订。随时发送“菜单”可以重新开始。",
  doneHint: "回复“菜单”重新开始，或回复“停止”结束。",
  openNowIntro: "现在（纽约时间）：",
  hoursUnknown: "未公布营业时间，请打电话确认",
  otherLanguage:
    "目前本指南提供英文、西班牙文和中文。需要其他语言，请拨打 311 并要求免费口译。",
  checkedPhone: (d) => `${d} 电话核实`,
  checkedPage: (d) => `来自官方信息，${d}。尚未电话核实`,
  checkedOrg: (d) => `${d} 由机构确认`,
  notAccepting: "目前不接收新客户",
  waitlist: "新客户需排队等候",
  agingWarning: "信息可能已过时",
  hours: "营业时间",
  callLabel: "电话",
  source: "来源",
  helpsWith: "可帮助",
  who: "服务对象",
  kinds: { legal_aid: "免费律师", hotline: "市政热线", info_center: "法律信息（不是律师）" },
};

export const MESSAGES: Record<Lang, Msg> = { en, es, zh };

/** Punctuation that differs by language: Chinese uses full-width marks. */
export const PUNCT: Record<Lang, { colon: string; list: string; open: string; close: string }> = {
  en: { colon: ": ", list: "; ", open: "(", close: ")" },
  es: { colon: ": ", list: "; ", open: "(", close: ")" },
  zh: { colon: "：", list: "；", open: "（", close: "）" },
};

/** Locale tags for dates and for speech. */
export const LOCALES: Record<Lang, string> = { en: "en-US", es: "es-US", zh: "zh-CN" };

export function formatDate(iso: string, lang: Lang): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString(LOCALES[lang], {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
