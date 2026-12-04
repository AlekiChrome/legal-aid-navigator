import { classifyIssue } from "./classify";
import { formatListing } from "./format";
import { detectUrgency, guessLanguage, isNoAnswer, type Urgency } from "./safety";
import type { Understanding } from "../ai/understand";
import { describeOpenStatus, openStatus } from "../directory/openNow";
import { ALL_LISTINGS, search } from "../directory/repository";
import type { IssueArea, Listing } from "../directory/types";
import { isBrooklynZip, normalizeZip } from "../directory/zips";
import { MESSAGES, type Lang } from "../i18n/messages";
import { PREPARE } from "../i18n/prepare";

/**
 * A rules-based conversation. Given the current state and one incoming
 * message, it returns the replies and the next state. It has no side effects,
 * so every path can be tested and every reply traced to reviewed text.
 *
 * When the AI is on, it passes in labels for the message (language, problem,
 * ZIP, urgency, intent). Those labels only choose which reviewed reply to
 * send; they never become reply text. Safety checks run in code first.
 */
export type Step = "language" | "safety" | "issue" | "zip" | "results" | "stopped";

export type State = {
  step: Step;
  lang?: Lang;
  issue?: IssueArea;
  zip?: string;
  /** How many results have been sent so far. */
  shown: number;
  /** Ids of listings sent, so CALL can repeat their numbers. */
  sentIds: string[];
};

export type Turn = { replies: string[]; state: State };

export type EngineOptions = {
  listings?: Listing[];
  now?: Date;
  showUnverified?: boolean;
  pageSize?: number;
  /** Labels from the AI for this message, or null/undefined when it's off or unsure. */
  understanding?: Understanding | null;
};

export const INITIAL_STATE: State = { step: "language", shown: 0, sentIds: [] };

const KEYWORDS = {
  stop: ["stop", "stopall", "unsubscribe", "cancel", "end", "quit", "parar", "baja", "alto", "停止", "退订"],
  restart: ["menu", "menú", "start", "restart", "help", "hi", "hello", "inicio", "hola", "ayuda", "菜单", "你好", "您好", "开始", "帮助"],
  more: ["more", "mas", "más", "更多"],
  call: ["call", "llamar", "电话", "打电话"],
  live: ["live", "vivo", "human", "humano", "person", "persona", "真人", "人工"],
  emergency: ["emergency", "emergencia", "911", "紧急"],
  skip: ["skip", "saltar", "omitir", "跳过"],
  ready: ["ready", "listo", "lista", "准备"],
  open: ["open", "open now", "abierto", "abierto ahora", "abiertos", "营业", "开门"],
};

/** Greetings that also pick the language. */
const STARTERS: Record<string, Lang> = { hola: "es", ayuda: "es", inicio: "es", "menú": "es", "你好": "zh", "您好": "zh", "菜单": "zh", "开始": "zh", "帮助": "zh" };

function is(text: string, list: string[]): boolean {
  return list.includes(text);
}

export function respond(state: State, input: string, opts: EngineOptions = {}): Turn {
  const text = input.trim().toLowerCase().replace(/[.!?¡¿。！？]+$/u, "");
  const lang: Lang = state.lang ?? "en";
  const m = MESSAGES[lang];
  const u = opts.understanding ?? null;
  const isMenuNumber = /^\d$/.test(text);

  // Global keywords work from any step. STOP is a keyword only, never an AI guess.
  if (is(text, KEYWORDS.stop)) {
    return { replies: [m.stopped], state: { ...INITIAL_STATE, step: "stopped", lang: state.lang } };
  }
  if (is(text, KEYWORDS.emergency)) {
    return { replies: [m.emergency, m.courtSoon], state };
  }
  if (is(text, KEYWORDS.restart) || state.step === "stopped" || (u?.intent === "start_over" && state.lang)) {
    if (state.lang) {
      return { replies: [m.issueMenu], state: { ...INITIAL_STATE, step: "issue", lang: state.lang } };
    }
    if (STARTERS[text]) return chooseLanguage(STARTERS[text]);
    return { replies: [MESSAGES.en.languageMenu], state: { ...INITIAL_STATE } };
  }

  // Safety in code first. The AI can add a warning but never take one away.
  const urgency: Urgency | undefined =
    detectUrgency(input) ?? (u?.urgency === "danger" || u?.urgency === "court_soon" ? u.urgency : undefined);

  if (state.lang) {
    if (is(text, KEYWORDS.live) || u?.intent === "talk_to_person") return { replies: [m.live], state };
    if ((is(text, KEYWORDS.ready) || u?.intent === "what_to_bring") && state.issue) {
      const prep = PREPARE[state.issue];
      return { replies: [[m.readyIntro, ...prep.items[lang].map((i) => `- ${i}`), m.readyNote].join("\n")], state };
    }
    if (is(text, KEYWORDS.call) || (u?.intent === "call_numbers" && state.sentIds.length)) {
      return { replies: [callReply(state, lang, opts)], state };
    }
    if ((is(text, KEYWORDS.open) || u?.intent === "open_now") && state.sentIds.length) {
      return { replies: [openNowReply(state, lang, opts)], state };
    }
  }

  // What the message says about the problem and ZIP, from the menu, the AI or keywords.
  const menuIssue = isMenuNumber ? classifyIssue(text) : undefined;
  const issue = menuIssue ?? u?.issue ?? (isMenuNumber ? undefined : classifyIssue(text));
  const zip = isMenuNumber ? undefined : (normalizeZip(input) ?? u?.zip ?? undefined);

  switch (state.step) {
    case "language": {
      if (text === "1" || text === "english" || text === "ingles" || text === "inglés") return chooseLanguage("en");
      if (text === "2" || text === "español" || text === "espanol" || text === "spanish") return chooseLanguage("es");
      if (text === "3" || text === "中文" || text === "chinese" || text === "zhongwen" || text === "普通话") return chooseLanguage("zh");
      if (u?.language === "other") {
        return { replies: [MESSAGES.en.otherLanguage, MESSAGES.en.languageMenu], state };
      }
      // Someone may start by describing their problem. Pick their language and keep what they said.
      if (issue || urgency) {
        const chosen: Lang = u?.language ?? guessLanguage(input);
        const cm = MESSAGES[chosen];
        const next: State = {
          ...INITIAL_STATE,
          step: "safety",
          lang: chosen,
          issue: issue && issue !== "other" ? issue : undefined,
          zip,
        };
        if (urgency) return afterSafety(next, chosen, opts, [cm.welcome, ...urgentReplies(urgency, chosen)], issue);
        return { replies: [cm.welcome, cm.safety], state: next };
      }
      return { replies: [MESSAGES.en.languageMenu], state };
    }

    case "safety": {
      const known: State = { ...state, issue: (issue !== "other" ? issue : undefined) ?? state.issue, zip: zip ?? state.zip };
      if (text === "1") return afterSafety(state, lang, opts, [m.emergency]);
      if (text === "2" || text === "4") return afterSafety(state, lang, opts, [m.courtSoon]);
      if (text === "3") return afterSafety(state, lang, opts, []);
      if (urgency) return afterSafety(known, lang, opts, urgentReplies(urgency, lang), issue);
      if (isNoAnswer(text) || u?.intent === "answer_safety_no" || u?.urgency === "none") {
        return afterSafety(known, lang, opts, [], issue);
      }
      // Someone may skip straight to describing their problem; don't make them repeat it.
      if (issue && issue !== "other") return afterSafety(known, lang, opts, [], issue);
      return { replies: [m.safety], state };
    }

    case "issue": {
      const prefix = urgency ? urgentReplies(urgency, lang) : [];
      if (!issue) return { replies: [...prefix, m.issueUnclear, m.issueMenu], state };
      if (issue === "other") return { replies: [...prefix, m.outOfScope, m.doneHint], state };
      return askZipOrShow({ ...state, issue, zip: zip ?? state.zip }, lang, opts, prefix);
    }

    case "zip": {
      if (is(text, KEYWORDS.skip)) return showResults({ ...state, zip: undefined }, lang, opts, []);
      const prefix = urgency ? urgentReplies(urgency, lang) : [];
      const nextIssue = !isMenuNumber && issue && issue !== "other" ? issue : state.issue;
      if (!zip) {
        if (nextIssue !== state.issue) return { replies: [...prefix, m.zipAsk], state: { ...state, issue: nextIssue } };
        return { replies: [...prefix, m.zipInvalid], state };
      }
      const note = isBrooklynZip(zip) ? [] : [m.zipNotBrooklyn];
      return showResults({ ...state, issue: nextIssue, zip }, lang, opts, [...prefix, ...note]);
    }

    case "results": {
      if (is(text, KEYWORDS.more) || u?.intent === "more_results") return showResults(state, lang, opts, []);
      const prefix = urgency ? urgentReplies(urgency, lang) : [];
      // A new problem starts a new search, reusing the ZIP they already gave.
      if (issue && issue !== "other" && text.length > 1 && (issue !== state.issue || zip)) {
        return askZipOrShow({ ...state, issue, zip: zip ?? state.zip, shown: 0, sentIds: [] }, lang, opts, prefix);
      }
      if (issue === "other" && u) return { replies: [...prefix, m.outOfScope, m.doneHint], state };
      return { replies: [...prefix, m.doneHint], state };
    }
  }
  return { replies: [MESSAGES.en.languageMenu], state: { ...INITIAL_STATE } };
}

function urgentReplies(urgency: Urgency, lang: Lang): string[] {
  const m = MESSAGES[lang];
  return urgency === "danger" ? [m.emergency] : [m.courtSoon];
}

/** After the safety question: go as far as what they've already told us allows. */
function afterSafety(state: State, lang: Lang, opts: EngineOptions, prefix: string[], issue?: IssueArea | "other"): Turn {
  const m = MESSAGES[lang];
  if (issue === "other" && !state.issue) return { replies: [...prefix, m.outOfScope, m.doneHint], state: { ...state, step: "issue" } };
  if (!state.issue) return { replies: [...prefix, m.issueMenu], state: { ...state, step: "issue" } };
  return askZipOrShow(state, lang, opts, prefix);
}

function askZipOrShow(state: State, lang: Lang, opts: EngineOptions, prefix: string[]): Turn {
  const m = MESSAGES[lang];
  if (!state.zip) return { replies: [...prefix, m.zipAsk], state: { ...state, step: "zip" } };
  const note = isBrooklynZip(state.zip) ? [] : [m.zipNotBrooklyn];
  return showResults({ ...state, shown: 0, sentIds: [] }, lang, opts, [...prefix, ...note]);
}

function openNowReply(state: State, lang: Lang, opts: EngineOptions): string {
  const m = MESSAGES[lang];
  const listings = opts.listings ?? ALL_LISTINGS;
  const now = opts.now ?? new Date();
  const lines = state.sentIds
    .map((id) => listings.find((l) => l.id === id))
    .filter((l): l is Listing => Boolean(l))
    .map((l) => {
      const s = openStatus(l.schedule, now);
      return `${l.name}: ${s ? describeOpenStatus(s, lang) : m.hoursUnknown}`;
    });
  return [m.openNowIntro, ...lines].join("\n");
}

function chooseLanguage(lang: Lang): Turn {
  const m = MESSAGES[lang];
  return { replies: [m.welcome, m.safety], state: { ...INITIAL_STATE, step: "safety", lang } };
}

function showResults(state: State, lang: Lang, opts: EngineOptions, prefix: string[]): Turn {
  const m = MESSAGES[lang];
  const pageSize = opts.pageSize ?? 3;
  const all = search(opts.listings ?? ALL_LISTINGS, {
    issue: state.issue!,
    zip: state.zip,
    now: opts.now,
    showUnverified: opts.showUnverified,
  });

  const page = all.slice(state.shown, state.shown + pageSize);
  if (page.length === 0) {
    const msg = state.shown === 0 ? m.noResults : m.noMore;
    return { replies: [...prefix, msg], state: { ...state, step: "results" } };
  }

  const shown = state.shown + page.length;
  const hasMore = shown < all.length;
  const replies = [
    ...prefix,
    m.resultsIntro(page.length),
    ...page.map((l, i) => formatListing(l, lang, state.shown + i + 1, opts.now)),
    m.resultsFooter(hasMore),
  ];
  return {
    replies,
    state: { ...state, step: "results", shown, sentIds: [...state.sentIds, ...page.map((l) => l.id)] },
  };
}

function callReply(state: State, lang: Lang, opts: EngineOptions): string {
  const m = MESSAGES[lang];
  const listings = opts.listings ?? ALL_LISTINGS;
  const sent = state.sentIds
    .map((id) => listings.find((l) => l.id === id))
    .filter((l): l is Listing => Boolean(l));
  if (sent.length === 0) return m.live;
  return m.call(sent.map((l) => `${l.name}: ${l.phone}`).join("\n"));
}
