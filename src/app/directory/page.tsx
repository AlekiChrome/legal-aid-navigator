import Link from "next/link";
import { liveListings } from "@/lib/directory/live";
import { freshness, isShowable, lastCheck, lastHumanVerification } from "@/lib/directory/freshness";
import { showUnverified } from "@/lib/config";
import { formatDate } from "@/lib/i18n/messages";

export const dynamic = "force-dynamic"; // freshness depends on today's date

const AREA_LABEL: Record<string, string> = {
  housing: "Housing",
  benefits: "Benefits",
  debt_jobs: "Money or job",
  immigration: "Immigration",
};

export default async function DirectoryPage() {
  const now = new Date();
  const listings = (await liveListings()).filter((l) => isShowable(l, { now, showUnverified: showUnverified() }));

  return (
    <>
      <h1>Directory</h1>
      <p className="lede">
        Every listing links to where the information came from and shows when it was last checked. Listings that
        haven&apos;t been checked by phone in 90 days are hidden. See something wrong? Use &quot;Report a problem.&quot;
      </p>
      {showUnverified() && (
        <p className="notice">
          Development mode: showing listings imported from official directories that have not been phone-checked yet.
        </p>
      )}
      {listings.length === 0 && <p>No checked listings yet.</p>}
      {listings.map((l) => {
        const status = freshness(l, now);
        const human = lastHumanVerification(l);
        const check = human ?? lastCheck(l);
        return (
          <article key={l.id} className="card listing" aria-labelledby={`h-${l.id}`}>
            <h2 id={`h-${l.id}`}>{l.name}</h2>
            <p style={{ margin: "0 0 6px" }}>{l.summary.en}</p>
            <p style={{ margin: "0 0 6px" }}>
              <a href={`tel:${l.phone.replace(/[^\d+]/g, "")}`}>{l.phone}</a>
              {l.hours && ` · ${l.hours}`}
              {l.address && ` · ${l.address}`}
            </p>
            <p className="meta" style={{ margin: "0 0 6px" }}>
              {l.issueAreas.map((a) => AREA_LABEL[a]).join(", ")}
              {l.eligibility && ` · ${l.eligibility}`}
            </p>
            <p className="meta" style={{ margin: 0 }}>
              <span className={`badge${status === "fresh" ? "" : " warn"}`}>
                {status === "fresh" && "Phone-checked"}
                {status === "aging" && "May be out of date"}
                {status === "unverified" && "Not yet phone-checked"}
              </span>{" "}
              {check && `${human ? "Checked" : "Imported"} ${formatDate(check.date, "en")}`} · Source:{" "}
              {l.sources.map((s, i) => (
                <span key={s.url}>
                  {i > 0 && ", "}
                  <a href={s.url} rel="noopener noreferrer">
                    {s.label}
                  </a>
                </span>
              ))}{" "}
              · <Link href={`/report/${l.id}`}>Report a problem</Link>
            </p>
          </article>
        );
      })}
    </>
  );
}
