"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { classifyIssue } from "@/lib/conversation/classify";
import type { PublicListing } from "@/lib/directory/present";
import type { IssueArea } from "@/lib/directory/types";
import { isBrooklynZip } from "@/lib/directory/zips";
import { formatDate, LANGS, type Lang } from "@/lib/i18n/messages";
import { UI } from "@/lib/i18n/ui";
import {
  AlertIcon, ArrowLeftIcon, BriefcaseIcon, ChatIcon, CheckIcon, GlobeIcon, HomeIcon, PhoneIcon, PinIcon, ReceiptIcon, ShieldIcon, WalletIcon, XIcon,
} from "./Icons";
import { ListingCard } from "./ListingCard";
import { PrepPanel } from "./PrepPanel";
import { HeroVideo } from "./HeroVideo";
import { ShareBar } from "./ShareBar";

type Step = "welcome" | "safety" | "danger" | "court" | "issue" | "outOfScope" | "zip" | "results";

const PROGRESS: Partial<Record<Step, number>> = { safety: 1, danger: 1, court: 1, issue: 2, outOfScope: 2, zip: 3, results: 4 };
const TOTAL_STEPS = 4;
const PAGE = 3;
const RTC_PHONE = "(718) 557-1379";
/** Language tags for the page, so screen readers and fonts use the right language. */
const HTML_LANG: Record<Lang, string> = { en: "en", es: "es", zh: "zh-Hans" };

const ISSUE_ICONS: Record<IssueArea | "other", ReactNode> = {
  housing: <HomeIcon />,
  benefits: <ReceiptIcon />,
  work: <BriefcaseIcon />,
  debt: <WalletIcon />,
  immigration: <GlobeIcon />,
  other: <ChatIcon />,
};

export function Navigator() {
  const [lang, setLang] = useState<Lang>("en");
  const [step, setStep] = useState<Step>("welcome");
  const [history, setHistory] = useState<Step[]>([]);
  const [issue, setIssue] = useState<IssueArea>();
  const [describing, setDescribing] = useState(false);
  const [description, setDescription] = useState("");
  const [zip, setZip] = useState("");
  const [zipError, setZipError] = useState("");
  const [results, setResults] = useState<PublicListing[] | null>(null);
  const [shown, setShown] = useState(PAGE);
  const [openOnly, setOpenOnly] = useState(false);
  const [kindFilter, setKindFilter] = useState<"all" | "lawyers" | "info">("all");
  const [loadError, setLoadError] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchMiss, setSearchMiss] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const t = UI[lang];

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[lang];
  }, [lang]);

  // Move focus to each new screen's heading so screen readers announce it.
  useEffect(() => {
    if (step !== "welcome") headingRef.current?.focus();
  }, [step]);

  function go(next: Step) {
    setHistory((h) => [...h, step]);
    setStep(next);
    window.scrollTo({ top: 0 });
  }

  function back() {
    setStep(history.at(-1) ?? "welcome");
    setHistory(history.slice(0, -1));
  }

  function restart() {
    setHistory([]);
    setIssue(undefined);
    setDescribing(false);
    setDescription("");
    setZip("");
    setResults(null);
    setSearchText("");
    setSearchMiss(false);
    setStep("welcome");
  }

  /** The welcome-screen search still goes through the safety check first; it only skips picking a category. */
  function startFromSearch() {
    const area = classifyIssue(searchText);
    if (area && area !== "other") {
      setIssue(area);
      setSearchMiss(false);
    } else {
      setIssue(undefined);
      setSearchMiss(true);
    }
    go("safety");
  }

  /** After the safety screens: straight to ZIP if the search already told us the problem. */
  const afterSafety = () => go(issue ? "zip" : "issue");

  function chooseIssue(area: IssueArea | "other") {
    if (area === "other") {
      setDescribing(true);
      return;
    }
    setIssue(area);
    go("zip");
  }

  function submitDescription() {
    const area = classifyIssue(description);
    if (area && area !== "other") {
      setIssue(area);
      go("zip");
    } else {
      go("outOfScope");
    }
  }

  async function findHelp(useZip: boolean) {
    const clean = zip.trim();
    if (useZip && !/^\d{5}$/.test(clean)) {
      setZipError(t.zipInvalid);
      return;
    }
    setZipError("");
    if (!useZip) setZip("");
    setResults(null);
    setLoadError(false);
    setShown(PAGE);
    setOpenOnly(false);
    setKindFilter("all");
    go("results");
    const params = new URLSearchParams({ issue: issue!, lang });
    if (useZip) params.set("zip", clean);
    try {
      const res = await fetch(`/api/search?${params}`);
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { listings: PublicListing[] };
      setResults(data.listings);
    } catch {
      setLoadError(true);
    }
  }

  const lawyerCount = results?.filter((l) => l.kind === "legal_aid").length ?? 0;
  const openCount = results?.filter((l) => l.openNow?.open).length ?? 0;
  const hasHours = Boolean(results?.some((l) => l.openNow));
  const visible = (results ?? []).filter(
    (l) =>
      (!openOnly || l.openNow?.open) &&
      (kindFilter === "all" || (kindFilter === "lawyers" ? l.kind === "legal_aid" : l.kind !== "legal_aid")),
  );

  const progress = PROGRESS[step];
  const langToggle = (
    <div className="lang-switch" role="group" aria-label="Language · Idioma · 语言">
      <GlobeIcon size={18} />
      {LANGS.map((l) => (
        <button key={l} type="button" lang={HTML_LANG[l]} aria-pressed={lang === l} onClick={() => setLang(l)}>
          {UI[l].langName}
        </button>
      ))}
    </div>
  );

  if (step === "welcome") {
    return (
      <section className="welcome">
        <div className="hero-band">
          <HeroVideo lang={lang} />
          <div className="hero-inner">
            <div className="welcome-top">{langToggle}</div>
            <div className="welcome-main hero">
              <h1 className="display">{t.welcomeTitle}</h1>
              <p className="lede">{t.welcomeBody}</p>
              <ul className="trust-list">
                <li><CheckIcon /> {t.trustFree}</li>
                <li><ShieldIcon size={16} /> {t.trustPrivate}</li>
                <li><ChatIcon size={16} /> {t.trustNotLawyer}</li>
              </ul>
              <button type="button" className="btn primary big" onClick={() => { setIssue(undefined); setSearchMiss(false); go("safety"); }}>
                {t.start}
              </button>
              <form className="welcome-search" onSubmit={(e) => { e.preventDefault(); startFromSearch(); }}>
                <label htmlFor="welcome-search">{t.searchLabel}</label>
                <div className="search-row">
                  <input
                    id="welcome-search" type="search" value={searchText} maxLength={300}
                    onChange={(e) => setSearchText(e.target.value)} placeholder={t.searchPlaceholder} autoComplete="off"
                  />
                  <button type="submit" className="btn soft" disabled={searchText.trim().length < 3}>{t.searchGo}</button>
                </div>
              </form>
            </div>
            <aside className="welcome-side" aria-label={t.safetyTitle}>
              <div className="alert danger">
                <AlertIcon />
                <div>
                  <strong>{t.dangerTitle}</strong>
                  <p>{t.dangerBody}</p>
                </div>
              </div>
              <div className="alert court">
                <PhoneIcon size={22} />
                <div>
                  <strong>{t.safetyCourt}?</strong>
                  <p>{t.courtTitle}: <a href="tel:7185571379">{RTC_PHONE}</a></p>
                </div>
              </div>
            </aside>
          </div>
        </div>
        <h2 className="how-title">{t.topicsTitle}</h2>
        <div className="topics">
          {(["housing", "benefits", "work", "debt", "immigration"] as const).map((a) => (
            <button
              key={a}
              type="button"
              className="topic"
              data-tone={a}
              onClick={() => { setIssue(a); setSearchMiss(false); go("safety"); }}
            >
              <span className="tile-icon">{ISSUE_ICONS[a]}</span>
              <span className="topic-text">
                <strong>{t.issues[a].label}</strong>
                <span>{t.issues[a].hint}</span>
              </span>
            </button>
          ))}
          <button type="button" className="topic" onClick={() => { setIssue(undefined); setSearchMiss(false); go("safety"); }}>
            <span className="tile-icon">{ISSUE_ICONS.other}</span>
            <span className="topic-text">
              <strong>{t.topicsNotSure}</strong>
              <span>{t.topicsNotSureHint}</span>
            </span>
          </button>
        </div>
        <h2 className="how-title">{t.howTitle}</h2>
        <ol className="how">
          {t.howSteps.map(([title, body], i) => (
            <li key={title}>
              <span className="how-icon" aria-hidden="true">{[<ChatIcon key="c" />, <PinIcon key="p" size={24} />, <PhoneIcon key="ph" size={24} />][i]}</span>
              <strong>{title}</strong>
              <span>{body}</span>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section className={`flow${step === "results" ? " wide" : ""}`}>
      <div className="flow-head">
        <button type="button" className="back" onClick={back}>
          <ArrowLeftIcon /> {t.back}
        </button>
        {langToggle}
      </div>
      {progress && (
        <div className="progress" aria-label={t.stepOf(progress, TOTAL_STEPS)}>
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
            <span key={i} className={i < progress ? "on" : undefined} />
          ))}
        </div>
      )}
      {progress && progress < TOTAL_STEPS && <p className="step-count">{t.stepOf(progress, TOTAL_STEPS)}</p>}

      {step === "safety" && (
        <>
          <h1 className="question" ref={headingRef} tabIndex={-1}>{t.safetyTitle}</h1>
          <div className="tiles">
            <Tile tone="danger" icon={<AlertIcon />} label={t.safetyDanger} hint={t.safetyDangerHint} onClick={() => go("danger")} />
            <Tile tone="warn" icon={<PhoneIcon size={24} />} label={t.safetyCourt} hint={t.safetyCourtHint} onClick={() => go("court")} />
            <Tile icon={<CheckIcon size={24} />} label={t.safetyNo} onClick={afterSafety} />
            <Tile icon={<ChatIcon />} label={t.safetyUnsure} onClick={() => go("court")} />
          </div>
        </>
      )}

      {step === "danger" && (
        <>
          <h1 className="question" ref={headingRef} tabIndex={-1}>{t.dangerTitle}</h1>
          <div className="panel danger">
            <p>{t.dangerBody}</p>
            <a className="btn danger big" href="tel:911"><PhoneIcon /> 911</a>
          </div>
          <button type="button" className="btn soft big" onClick={afterSafety}>{t.keepGoing}</button>
        </>
      )}

      {step === "court" && (
        <>
          <h1 className="question" ref={headingRef} tabIndex={-1}>{t.courtTitle}</h1>
          <div className="panel warn">
            <p>{t.courtBody}</p>
            <a className="btn primary big" href="tel:7185571379"><PhoneIcon /> {RTC_PHONE}</a>
            <p className="small">{t.courtInBuilding}</p>
          </div>
          <button type="button" className="btn soft big" onClick={afterSafety}>{t.keepGoing}</button>
        </>
      )}

      {step === "issue" && (
        <>
          <h1 className="question" ref={headingRef} tabIndex={-1}>{t.issueTitle}</h1>
          {searchMiss && <p className="notice">{t.searchNoMatch}</p>}
          <div className="tiles">
            {(["housing", "benefits", "work", "debt", "immigration"] as const).map((a) => (
              <Tile key={a} tone={a} icon={ISSUE_ICONS[a]} label={t.issues[a].label} hint={t.issues[a].hint} selected={issue === a} onClick={() => chooseIssue(a)} />
            ))}
            <Tile icon={ISSUE_ICONS.other} label={t.issues.other.label} hint={t.issues.other.hint} selected={describing} onClick={() => chooseIssue("other")} />
          </div>
          {describing && (
            <form className="describe" onSubmit={(e) => { e.preventDefault(); submitDescription(); }}>
              <label htmlFor="describe">{t.describeLabel}</label>
              <textarea id="describe" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t.describePlaceholder} autoFocus maxLength={300} />
              <button type="submit" className="btn primary big" disabled={description.trim().length < 3}>{t.continue}</button>
            </form>
          )}
        </>
      )}

      {step === "outOfScope" && (
        <>
          <h1 className="question" ref={headingRef} tabIndex={-1}>{t.outOfScopeTitle}</h1>
          <div className="panel">
            <p>{t.outOfScopeBody}</p>
            <div className="actions">
              <a className="btn primary" href="tel:311"><PhoneIcon /> 311</a>
              <a className="btn soft" href="https://www.lawhelpny.org" target="_blank" rel="noopener noreferrer">LawHelpNY</a>
            </div>
          </div>
          <button type="button" className="btn soft big" onClick={restart}>{t.startOver}</button>
        </>
      )}

      {step === "zip" && (
        <>
          <h1 className="question" ref={headingRef} tabIndex={-1}>{t.zipTitle}</h1>
          <form className="zip-form" onSubmit={(e) => { e.preventDefault(); void findHelp(true); }}>
            <label htmlFor="zip">{t.zipLabel}</label>
            <input
              id="zip" inputMode="numeric" autoComplete="postal-code" maxLength={5} placeholder="11226" value={zip}
              onChange={(e) => setZip(e.target.value.replace(/\D/g, ""))}
              aria-describedby="zip-hint zip-error" aria-invalid={Boolean(zipError)}
            />
            <p className="small" id="zip-hint">{t.zipHint}</p>
            {zipError && <p className="field-error" id="zip-error" role="alert">{zipError}</p>}
            <div className="stack">
              <button type="submit" className="btn primary big">{t.continue}</button>
              <button type="button" className="btn ghost big" onClick={() => void findHelp(false)}>{t.skip}</button>
            </div>
          </form>
        </>
      )}

      {step === "results" && issue && (
        <>
          {!results && !loadError && (
            <h1 className="question" ref={headingRef} tabIndex={-1} aria-busy="true">{t.loading}</h1>
          )}
          {loadError && (
            <>
              <h1 className="question" ref={headingRef} tabIndex={-1}>{t.error}</h1>
              <button type="button" className="btn primary big" onClick={() => void findHelp(Boolean(zip))}>{t.continue}</button>
            </>
          )}
          {results && (
            <>
              <h1 className="question" ref={headingRef} tabIndex={-1}>
                {results.length ? t.resultsTitle(results.length, t.issues[issue].label) : t.noResultsTitle}
              </h1>
              <div className="filters">
                <button type="button" className="filter" onClick={() => { setHistory([]); setStep("issue"); }}>
                  {ISSUE_ICONS[issue]} {t.issues[issue].label} <XIcon />
                </button>
                {zip && (
                  <button type="button" className="filter" onClick={() => { setHistory(["issue"]); setStep("zip"); }}>
                    {zip} <XIcon />
                  </button>
                )}
              </div>
              {zip && !isBrooklynZip(zip) && <p className="notice">{t.zipNotBrooklyn}</p>}
              {results.length === 0 ? (
                <div className="panel">
                  <p>{t.noResultsBody}</p>
                  <a className="btn primary" href="tel:311"><PhoneIcon /> 311</a>
                </div>
              ) : (
                <>
                  <PrepPanel issue={issue} lang={lang} />
                  <div className="result-filters" role="group" aria-label={t.resultsFilterLabel}>
                    {hasHours && (
                      <button type="button" className="filter-chip" aria-pressed={openOnly} onClick={() => { setOpenOnly((v) => !v); setShown(PAGE); }}>
                        <span className="dot" aria-hidden="true" /> {t.filterOpenNow} <span className="count">{openCount}</span>
                      </button>
                    )}
                    {lawyerCount > 0 && lawyerCount < results.length && (
                      <>
                        <button type="button" className="filter-chip" aria-pressed={kindFilter === "lawyers"} onClick={() => { setKindFilter((k) => (k === "lawyers" ? "all" : "lawyers")); setShown(PAGE); }}>
                          {t.filterLawyers} <span className="count">{lawyerCount}</span>
                        </button>
                        <button type="button" className="filter-chip" aria-pressed={kindFilter === "info"} onClick={() => { setKindFilter((k) => (k === "info" ? "all" : "info")); setShown(PAGE); }}>
                          {t.filterInfo} <span className="count">{results.length - lawyerCount}</span>
                        </button>
                      </>
                    )}
                  </div>
                  <p className="small">{t.referralNote} {t.hoursNote}</p>
                  {visible.length === 0 ? (
                    <div className="panel">
                      <p>{t.filterNone}</p>
                      <button type="button" className="btn soft" onClick={() => { setOpenOnly(false); setKindFilter("all"); }}>{t.clearFilters}</button>
                    </div>
                  ) : (
                    <div className="results">
                      {visible.slice(0, shown).map((l) => (
                        <ListingCard key={l.id} listing={l} lang={lang} headingLevel="h2" reportHref={`/report/${l.id}`} showFeedback />
                      ))}
                    </div>
                  )}
                  {shown < visible.length && (
                    <button type="button" className="btn soft big" onClick={() => setShown((n) => n + PAGE)}>{t.showMore}</button>
                  )}
                  {visible.length > 0 && <ShareBar listings={visible} issueLabel={t.issues[issue].label} lang={lang} />}
                  <ol className="print-list" aria-hidden="true">
                    {visible.map((l) => (
                      <li key={l.id}>
                        <strong>{l.name}</strong> · {l.phone}
                        {l.hours && <> · {l.hours}</>}
                        {l.address && <><br />{l.address}</>}
                        <br />{l.summary}
                        {l.checkedOn && l.sources[0] && <><br /><small>{t.checkedFrom(l.sources[0].host, formatDate(l.checkedOn, lang))}</small></>}
                      </li>
                    ))}
                  </ol>
                </>
              )}
              <p className="need-person">{t.needPerson}</p>
              <button type="button" className="btn ghost" onClick={restart}>{t.startOver}</button>
            </>
          )}
        </>
      )}
    </section>
  );
}

type TileProps = {
  icon: ReactNode;
  label: string;
  hint?: string;
  tone?: string;
  wide?: boolean;
  selected?: boolean;
  onClick: () => void;
};

function Tile({ icon, label, hint, tone, wide, selected, onClick }: TileProps) {
  return (
    <button
      type="button"
      className={`tile${wide ? " wide" : ""}${selected ? " selected" : ""}`}
      data-tone={tone}
      aria-pressed={selected}
      onClick={onClick}
    >
      <span className="tile-icon">{icon}</span>
      <span className="tile-text">
        <span className="tile-label">{label}</span>
        {hint && <span className="tile-hint">{hint}</span>}
      </span>
    </button>
  );
}
