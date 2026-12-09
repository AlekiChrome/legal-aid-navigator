import type { PublicListing } from "@/lib/directory/present";
import { formatDate, PUNCT, type Lang } from "@/lib/i18n/messages";
import { UI } from "@/lib/i18n/ui";
import { CheckIcon, ExternalIcon, PhoneIcon, PinIcon } from "./Icons";
import { speakablePhone } from "@/lib/i18n/speech";
import { Feedback } from "./Feedback";
import { ReadAloud } from "./ReadAloud";

type Props = { listing: PublicListing; lang: Lang; reportHref?: string; headingLevel?: "h2" | "h3"; showFeedback?: boolean };

const TOP_HELPS = 3;

/**
 * One organization. What matters for deciding whether to call stays up front
 * (what they help with, whether they're open, where the details came from,
 * and the Call button); everything else waits under "More details".
 */
export function ListingCard({ listing: l, lang, reportHref, headingLevel = "h3", showFeedback = false }: Props) {
  const t = UI[lang];
  const p = PUNCT[lang];
  const Heading = headingLevel;
  const date = l.checkedOn ? formatDate(l.checkedOn, lang) : undefined;
  const source = l.sources[0];
  const extraHelps = l.helpsWith.length - TOP_HELPS;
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

      <ul className="helps compact" aria-label={t.helpsWithTitle}>
        {l.helpsWith.slice(0, TOP_HELPS).map((h) => (
          <li key={h}>{h}</li>
        ))}
        {extraHelps > 0 && <li className="more-helps">{t.moreHelps(extraHelps)}</li>}
      </ul>

      <ul className="chips" aria-label="Trust details">
        {l.openNow && (
          <li className={`chip ${l.openNow.open ? "open" : "closed"}`} title={t.hoursNote}>
            {l.openNow.label}
          </li>
        )}
        {l.acceptingClients === "no" && <li className="chip warn">{t.notAccepting}</li>}
        {l.acceptingClients === "waitlist" && <li className="chip warn">{t.waitlist}</li>}
        {date && l.status === "aging" && <li className="chip warn">{t.mayBeOld}</li>}
        {date && l.status === "fresh" ? (
          <li className="chip ok">
            <CheckIcon /> {l.checkedBy === "organization" ? t.orgConfirmed(date) : t.phoneChecked(date)}
          </li>
        ) : (
          date &&
          source && (
            <li className="chip">
              <a href={source.url} target="_blank" rel="noopener noreferrer">
                {t.checkedFrom(source.host, date)} <ExternalIcon />
              </a>
            </li>
          )
        )}
      </ul>

      <div className="actions">
        <a className="btn primary" href={l.telHref}>
          <PhoneIcon /> <span className="sr-only">{t.callNow}</span>
          {l.phone}
        </a>
        {l.mapsHref && (
          <a className="btn soft" href={l.mapsHref} target="_blank" rel="noopener noreferrer">
            <PinIcon /> {t.directions}
          </a>
        )}
      </div>

      <details className="more">
        <summary>{t.moreDetails}</summary>
        <div className="more-body">
          {extraHelps > 0 && (
            <>
              <p className="detail-title">{t.helpsWithTitle}</p>
              <ul className="helps">
                {l.helpsWith.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </>
          )}
          {l.eligibility && (
            <>
              <p className="detail-title">{t.whoTitle}</p>
              <p className="who">{l.eligibility}</p>
            </>
          )}
          {(l.address || l.hours || l.languages.length > 0) && (
            <ul className="detail-list">
              {l.address && <li>{l.address}</li>}
              {l.hours && (
                <li>
                  {t.hours}
                  {p.colon}
                  {l.hours}
                </li>
              )}
              {l.languages.length > 0 && (
                <li>
                  {t.languagesLabel}
                  {p.colon}
                  {l.languages.join(lang === "zh" ? "、" : ", ")}
                </li>
              )}
            </ul>
          )}
          <p className="detail-title">{t.source}</p>
          <ul className="detail-list">
            {date && l.status === "unverified" && <li>{t.unverifiedExplain(date)}</li>}
            {l.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.label || s.host} <ExternalIcon />
                </a>
              </li>
            ))}
          </ul>
          {showFeedback && <Feedback listingId={l.id} lang={lang} />}
          {reportHref && (
            <a className="report-link" href={reportHref}>
              {t.reportProblem}
            </a>
          )}
        </div>
      </details>
    </article>
  );
}
