import { ALL_LISTINGS } from "../src/lib/directory/repository";
import { partnerLink } from "../src/lib/security/partnerLinks";

// Prints each organization's private update link, to email to its staff.
// Set BASE_URL to your live site and PARTNER_LINK_SECRET to the same value the site uses.
const base = process.env.BASE_URL ?? "http://localhost:3000";
for (const l of ALL_LISTINGS) {
  const link = partnerLink(base, l.id);
  console.log(`${l.name}\n  ${link ?? "(set PARTNER_LINK_SECRET first)"}\n`);
}
