import { classifyIssue } from "./classify";
import { formatListing } from "./format";
import { ALL_LISTINGS, search } from "../directory/repository";
import type { IssueArea, Listing } from "../directory/types";
import { isBrooklynZip, normalizeZip } from "../directory/zips";
import { MESSAGES, type Lang } from "../i18n/messages";
import { PREPARE } from "../i18n/prepare";

/**
 * A rules-based conversation. Given the current state and one incoming
 * message, it returns the replies and the next state. It has no side effects,
 * so every path can be tested and every reply traced to reviewed text.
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
};

export const INITIAL_STATE: State = { step: "language", shown: 0, sentIds: [] };

const KEYWORDS = {
  stop: ["stop", "stopall", "unsubscribe", "cancel", "end", "quit", "parar", "baja", "alto"],
  restart: ["menu", "menú", "start", "restart", "help", "hi", "hello", "inicio", "hola", "ayuda"],
  more: ["more", "mas", "más"],
  call: ["call", "llamar"],
  live: ["live", "vivo", "human", "humano", "person", "persona"],
  emergency: ["emergency", "emergencia", "911"],
  skip: ["skip", "saltar", "omitir"],
  ready: ["ready", "listo", "lista"],
};

const SPANISH_STARTERS = new Set(["hola", "ayuda", "inicio", "menú"]);

function is(text: string, list: string[]): boolean {
  return list.includes(text);
}

export function respond(state: State, input: string, opts: EngineOptions = {}): Turn {
  const text = input.trim().toLowerCase().replace(/[.!?¡¿]+$/u, "");
  const lang: Lang = state.lang ?? "en";
  const m = MESSAGES[lang];

  // Global keywords work from any step.
  if (is(text, KEYWORDS.stop)) {
    return { replies: [m.stopped], state: { ...INITIAL_STATE, step: "stopped", lang: state.lang } };
  }
  if (is(text, KEYWORDS.emergency)) {
    return { replies: [m.emergency, m.courtSoon], state };
  }
  if (is(text, KEYWORDS.restart) || state.step === "stopped") {
    if (state.lang) {
      return { replies: [m.issueMenu], state: { ...INITIAL_STATE, step: "issue", lang: state.lang } };
    }
    if (SPANISH_STARTERS.has(text)) return chooseLanguage("es");
    return { replies: [MESSAGES.en.languageMenu], state: { ...INITIAL_STATE } };
  }
  if (is(text, KEYWORDS.live) && state.lang) {
    return { replies: [m.live], state };
  }
  if (is(text, KEYWORDS.ready) && state.lang && state.issue) {
    const prep = PREPARE[state.issue];
    return { replies: [[m.readyIntro, ...prep.items[lang].map((i) => `- ${i}`), m.readyNote].join("\n")], state };
  }
  if (is(text, KEYWORDS.call) && state.lang) {
    return { replies: [callReply(state, lang, opts)], state };
  }

  switch (state.step) {
    case "language": {
      if (text === "1" || text === "english" || text === "ingles" || text === "inglés") return chooseLanguage("en");
      if (text === "2" || text === "español" || text === "espanol" || text === "spanish") return chooseLanguage("es");
      return { replies: [MESSAGES.en.languageMenu], state };
    }

    case "safety": {
      const next: State = { ...state, step: "issue" };
      if (text === "1") return { replies: [m.emergency, m.issueMenu], state: next };
      if (text === "2" || text === "4") return { replies: [m.courtSoon, m.issueMenu], state: next };
      if (text === "3") return { replies: [m.issueMenu], state: next };
      // Someone may skip straight to describing their problem; don't make them repeat it.
      const issue = classifyIssue(text);
      if (issue && issue !== "other") return { replies: [m.zipAsk], state: { ...state, step: "zip", issue } };
      return { replies: [m.safety], state };
    }

    case "issue": {
      const issue = classifyIssue(text);
      if (!issue) return { replies: [m.issueUnclear, m.issueMenu], state };
      if (issue === "other") return { replies: [m.outOfScope, m.doneHint], state };
      return { replies: [m.zipAsk], state: { ...state, step: "zip", issue } };
    }

    case "zip": {
      if (is(text, KEYWORDS.skip)) return showResults({ ...state, zip: undefined }, lang, opts, []);
      const zip = normalizeZip(text);
      if (!zip) return { replies: [m.zipInvalid], state };
      const prefix = isBrooklynZip(zip) ? [] : [m.zipNotBrooklyn];
      return showResults({ ...state, zip }, lang, opts, prefix);
    }

    case "results": {
      if (is(text, KEYWORDS.more)) return showResults(state, lang, opts, []);
      // A new free-text problem restarts the search on that topic.
      const issue = classifyIssue(text);
      if (issue && issue !== "other" && text.length > 1) {
        return { replies: [m.zipAsk], state: { ...state, step: "zip", issue, shown: 0, sentIds: [] } };
      }
      return { replies: [m.doneHint], state };
    }
  }
  return { replies: [MESSAGES.en.languageMenu], state: { ...INITIAL_STATE } };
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
