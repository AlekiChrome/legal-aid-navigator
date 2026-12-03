import Link from "next/link";
import { ListingCard } from "@/components/ListingCard";
import { showUnverified } from "@/lib/config";
import { isShowable } from "@/lib/directory/freshness";
import { liveListings } from "@/lib/directory/live";
import { toPublic } from "@/lib/directory/present";
import { ISSUE_AREAS, type IssueArea } from "@/lib/directory/types";
import { UI } from "@/lib/i18n/ui";

export const dynamic = "force-dynamic"; // freshness depends on today's date

const KIND_ORDER = { legal_aid: 0, hotline: 1, info_center: 2 } as const;

export default async function DirectoryPage({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  const { area: rawArea } = await searchParams;
  const area = ISSUE_AREAS.find((a) => a === rawArea) as IssueArea | undefined;
  const t = UI.en;
  const now = new Date();
  const listings = (await liveListings())
    .filter((l) => isShowable(l, { now, showUnverified: showUnverified() }))
    .filter((l) => !area || l.issueAreas.includes(area))
    .sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || a.name.localeCompare(b.name))
    .map((l) => toPublic(l, "en", now));

  return (
    <>
      <div className="page-intro">
        <h1 className="page-title">Directory</h1>
        <p className="lede">
          Every listing says what kind of help it is, what they help with and who can get help. Each links to where its
          details came from and shows when it was last checked. See something wrong? Use &quot;Report a problem.&quot;
        </p>
      </div>
      <nav className="cat-filter" aria-label="Filter by problem">
        <Link href="/directory" aria-current={!area ? "page" : undefined}>{t.allCategories}</Link>
        {ISSUE_AREAS.map((a) => (
          <Link key={a} href={`/directory?area=${a}`} aria-current={area === a ? "page" : undefined}>
            {t.issues[a].label}
          </Link>
        ))}
      </nav>
      {showUnverified() && (
        <p className="dev-banner">
          Development mode: showing listings that haven&apos;t been phone-checked yet.
        </p>
      )}
      {listings.length === 0 ? (
        <p>No checked listings yet.</p>
      ) : (
        <div className="grid">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} lang="en" headingLevel="h2" reportHref={`/report/${l.id}`} />
          ))}
        </div>
      )}
    </>
  );
}
