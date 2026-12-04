import type { IssueArea } from "@/lib/directory/types";
import type { Lang } from "@/lib/i18n/messages";
import { PREPARE } from "@/lib/i18n/prepare";
import { UI } from "@/lib/i18n/ui";
import { ExternalIcon } from "./Icons";
import { ReadAloud } from "./ReadAloud";

/** "What to have ready when you call" for one problem type, with its official sources. */
export function PrepPanel({ issue, lang }: { issue: IssueArea; lang: Lang }) {
  const t = UI[lang];
  const prep = PREPARE[issue];
  return (
    <details className="prep">
      <summary>{t.prepTitle}</summary>
      <ul className="prep-list">
        {prep.items[lang].map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="small">{t.prepNote}</p>
      <p className="small prep-from">{t.prepSources}:</p>
      <ul className="prep-sources">
        {prep.sources.map((src) => (
          <li key={src.url}>
            <a href={src.url} target="_blank" rel="noopener noreferrer">
              {src.label} <ExternalIcon />
            </a>
          </li>
        ))}
      </ul>
      <ReadAloud text={`${t.prepTitle}. ${prep.items[lang].join(". ")}`} lang={lang} />
    </details>
  );
}
