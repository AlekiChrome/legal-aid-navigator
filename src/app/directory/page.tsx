import { ListingCard } from "@/components/ListingCard";
import { showUnverified } from "@/lib/config";
import { isShowable } from "@/lib/directory/freshness";
import { liveListings } from "@/lib/directory/live";
import { toPublic } from "@/lib/directory/present";

export const dynamic = "force-dynamic"; // freshness depends on today's date

export default async function DirectoryPage() {
  const now = new Date();
  const listings = (await liveListings())
    .filter((l) => isShowable(l, { now, showUnverified: showUnverified() }))
    .map((l) => toPublic(l, "en", now));

  return (
    <>
      <div className="page-intro">
        <h1 className="page-title">Directory</h1>
        <p className="lede">
          Every listing links to where its details came from and shows when it was last checked. Listings not checked by
          phone in 90 days are hidden. See something wrong? Use &quot;Report a problem.&quot;
        </p>
      </div>
      {showUnverified() && (
        <p className="dev-banner">
          Development mode: showing listings imported from official directories that haven&apos;t been phone-checked yet.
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
