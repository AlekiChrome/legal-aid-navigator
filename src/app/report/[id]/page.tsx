import { notFound } from "next/navigation";
import { findListing } from "@/lib/directory/repository";
import { ReportForm } from "@/components/ReportForm";

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listing = findListing(id);
  if (!listing) notFound();

  return (
    <>
      <div className="page-intro">
      <h1 className="page-title">Report a problem</h1>
      <p className="lede">
        {listing.name} · {listing.phone}. Reports from the organization itself are applied right away. Others are
        checked within 2 business days. A wrong phone number or address pauses the listing until it&apos;s re-checked.
      </p>
      </div>
      <ReportForm listingId={listing.id} />
    </>
  );
}
