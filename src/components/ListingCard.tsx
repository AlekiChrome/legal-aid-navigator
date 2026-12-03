import type { PublicListing } from "@/lib/directory/present";
import { formatDate, type Lang } from "@/lib/i18n/messages";
import { UI } from "@/lib/i18n/ui";
import { CheckIcon, ExternalIcon, PhoneIcon, PinIcon } from "./Icons";

type Props = { listing: PublicListing; lang: Lang; reportHref?: string; headingLevel?: "h2" | "h3" };

/** One organization: what they do, how to reach them, and why you can trust the details. */
export function ListingCard({ listing: l, lang, reportHref, headingLevel = "h3" }: Props) {
  const t = UI[lang];
  const Heading = headingLevel;
  const date = l.checkedOn ? formatDate(l.checkedOn, lang) : undefined;

  return (
    <article className="listing" id={l.id} aria-labelledby={`name-${l.id}`}>
      <span className="kind" data-kind={l.kind}>{t.kinds[l.kind]}</span>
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
          {[l.address, l.hours && `${t.hours}: ${l.hours}`, l.languages.length > 0 && `${t.languagesLabel}: ${l.languages.join(", ")}`]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}

      <ul className="chips" aria-label="Trust details">
        {date && l.status === "fresh" && (
          <li className="chip ok">
            <CheckIcon /> {t.phoneChecked(date)}
          </li>
        )}
        {date && l.status === "aging" && <li className="chip warn">{t.mayBeOld}</li>}
        {date && l.status === "unverified" && <li className="chip warn">{t.notPhoneChecked(date)}</li>}
        {l.sources.slice(0, 1).map((s) => (
          <li key={s.url} className="chip">
            <a href={s.url} target="_blank" rel="noopener noreferrer">
              {t.source}: {s.host} <ExternalIcon />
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
      {reportHref && (
        <a className="report-link" href={reportHref}>
          {t.reportProblem}
        </a>
      )}
    </article>
  );
}
