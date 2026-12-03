import { ALL_LISTINGS } from "../src/lib/directory/repository";
import { dueForCheck, freshness, lastHumanVerification } from "../src/lib/directory/freshness";

// Run on a schedule (e.g. daily) and send the output to the data steward.
const now = new Date();
const due = dueForCheck(ALL_LISTINGS, now);

console.log(`${due.length} of ${ALL_LISTINGS.length} listings need a phone check:\n`);
for (const l of due) {
  const v = lastHumanVerification(l);
  console.log(`- ${l.name} (${l.phone}) · status: ${freshness(l, now)} · last phone check: ${v?.date ?? "never"}`);
  for (const q of l.openQuestions) console.log(`    ? ${q}`);
}
