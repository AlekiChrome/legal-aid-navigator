import type { PublicListing } from "@/lib/directory/present";
import { formatDate, PUNCT, type Lang } from "@/lib/i18n/messages";
import { UI } from "@/lib/i18n/ui";
import { CheckIcon, ExternalIcon, PhoneIcon, PinIcon } from "./Icons";
import { speakablePhone } from "@/lib/i18n/speech";
import { Feedback } from "./Feedback";
import { ReadAloud } from "./ReadAloud";

type Props = { listing: PublicListing; lang: Lang; reportHref?: string; headingLevel?: "h2" | "h3"; showFeedback?: boolean };

/** One organization: what they do, how to reach them, and why you can trust the details. */
export function ListingCard({ listing: l, lang, reportHref, headingLevel = "h3", showFeedback = false }: Props) {
  const t = UI[lang];
  const p = PUNCT[lang];
  const Heading = headingLevel;
  const date = l.checkedOn ? formatDate(l.checkedOn, lang) : undefined;
  const spoken = [
    l.name,
    t.kinds[l.kind],
    l.summary,
    `${t.helpsWithTitle}${p.colon}${l.helpsWith.join(lang === "zh" ? "。" : ". ")}`,
    l.eligibility && `${t.whoTitle}${p.colon}${l.eligibility}`,
    l.openNow?.label,
    l.hours && `${t.hours}${p.colon}${l.hours}`,
    `${t.callNow}${p.colon}${speakablePhone(l.phone)}`,
  ]
    .filter(Boolean)
    .join(". ");

  return (
    <article className="listing" id={l.id} aria-labelledby={`name-${l.id}`}>
      <div className="card-top">
        <span className="kind" data-kind={l.kind}>{t.kinds[l.kind]}</span>
        <ReadAloud text={spoken} lang={lang} />
      </div>
      <Heading className="listing-name" id={`name-${l.id}`}>
        {l.name}
      </Heading>
      <p className="listing-summary">{l.summary}</p>

      <p className="detail-title">{t.helpsWithTitle}</p>
      <ul className="helps">
        {l.helpsWith.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      {l.eligibility && (
        <>
          <p className="detail-title">{t.whoTitle}</p>
          <p className="who">{l.eligibility}</p>
        </>
      )}
      {(l.address || l.hours || l.languages.length > 0) && (
        <p className="listing-meta" style={{ marginTop: 10 }}>
          {[l.address, l.hours && `${t.hours}${p.colon}${l.hours}`, l.languages.length > 0 && `${t.languagesLabel}${p.colon}${l.languages.join(lang === "zh" ? "、" : ", ")}`]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}

      <ul className="chips" aria-label="Trust details">
        {l.openNow && (
          <li className={`chip ${l.openNow.open ? "open" : "closed"}`} title={t.hoursNote}>
            {l.openNow.label}
          </li>
        )}
        {date && l.status === "fresh" && (
          <li className="chip ok">
            <CheckIcon /> {l.checkedBy === "organization" ? t.orgConfirmed(date) : t.phoneChecked(date)}
          </li>
        )}
        {l.acceptingClients === "no" && <li className="chip warn">{t.notAccepting}</li>}
        {l.acceptingClients === "waitlist" && <li className="chip warn">{t.waitlist}</li>}
        {date && l.status === "aging" && <li className="chip warn">{t.mayBeOld}</li>}
        {date && l.status === "unverified" && <li className="chip warn">{t.notPhoneChecked(date)}</li>}
        {l.sources.slice(0, 1).map((s) => (
          <li key={s.url} className="chip">
            <a href={s.url} target="_blank" rel="noopener noreferrer">
              {t.source}{p.colon}{s.host} <ExternalIcon />
            </a>
          </li>
        ))}
      </ul>

      <div className="actions">
        <a className="btn primary" href={l.telHref}>
          <PhoneIcon /> <span className="sr-only">{t.callNow}</span>{l.phone}
        </a>
        {l.mapsHref && (
          <a className="btn soft" href={l.mapsHref} target="_blank" rel="noopener noreferrer">
            <PinIcon /> {t.directions}
          </a>
        )}
      </div>
      {showFeedback && <Feedback listingId={l.id} lang={lang} />}
      {reportHref && (
        <a className="report-link" href={reportHref}>
          {t.reportProblem}
        </a>
      )}
    </article>
  );
}
