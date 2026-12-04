import type { Metadata } from "next";
import { ListingCard } from "@/components/ListingCard";
import { PartnerForm } from "@/components/PartnerForm";
import { liveListings } from "@/lib/directory/live";
import { toPublic } from "@/lib/directory/present";
import { isValidPartnerToken } from "@/lib/security/partnerLinks";
import { feedback, summarizeFeedback } from "@/lib/store/feedback";

export const dynamic = "force-dynamic";
// The link's code is in the address, so never send it to other sites or let search engines keep it.
export const metadata: Metadata = { title: "Update your listing · Legal Aid Navigator", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function PartnerPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ t?: string }> }) {
  const [{ id }, { t }] = await Promise.all([params, searchParams]);
  const listing = (await liveListings()).find((l) => l.id === id);

  if (!listing || !isValidPartnerToken(id, t)) {
    return (
      <div className="page-intro">
        <h1 className="page-title">This link isn&apos;t valid</h1>
        <p className="lede">Partner update links are private to each organization. If yours stopped working, reply to the email it came in and we&apos;ll send a new one.</p>
      </div>
    );
  }

  const now = new Date();
  const fb = summarizeFeedback(await feedback.list(), id, now);
  const total = fb.helpful + fb.notHelpful;

  return (
    <>
      <div className="page-intro">
        <h1 className="page-title">Is your listing right?</h1>
        <p className="lede">
          This is exactly how <strong>{listing.name}</strong> appears to Brooklyn residents looking for free legal help. Please confirm it, or tell us what
          to change. It takes about a minute.
        </p>
      </div>
      <div className="partner-grid">
        <div>
          <ListingCard listing={toPublic(listing, "en", now)} lang="en" headingLevel="h2" />
          <section className="form-card fb-summary" aria-labelledby="fb-title">
            <h2 id="fb-title" className="detail-title" style={{ marginTop: 0 }}>What residents told us (last 90 days)</h2>
            {total === 0 ? (
              <p className="small">No feedback yet.</p>
            ) : (
              <ul className="small">
                <li>{fb.helpful} said it was helpful, {fb.notHelpful} said it wasn&apos;t</li>
                {fb.reasons.wrong_number > 0 && <li>{fb.reasons.wrong_number} reported a wrong number</li>}
                {fb.reasons.no_answer > 0 && <li>{fb.reasons.no_answer} couldn&apos;t get through</li>}
                {fb.reasons.couldnt_help > 0 && <li>{fb.reasons.couldnt_help} said you couldn&apos;t help with their problem</li>}
              </ul>
            )}
            <p className="small">Answers are anonymous. We never collect names or case details.</p>
          </section>
        </div>
        <PartnerForm
          listingId={id}
          token={t!}
          current={{
            phone: listing.phone,
            hours: listing.hours?.en,
            address: listing.address,
            helpsWith: listing.helpsWith.en.join("; "),
            eligibility: listing.eligibility?.en,
          }}
        />
      </div>
    </>
  );
}
