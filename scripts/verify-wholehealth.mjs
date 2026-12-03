// node scripts/verify-wholehealth.mjs [finder.json]
// Locks the store-finder parser: names, phones, hours and search. With a saved finder answer as
// the argument it also checks every real row; without one it reads the live finder.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import * as w from "../src/lib/wholehealth.ts";

assert.equal(w.clean("Lisa&#8217;s &amp; Co\u00a0"), "Lisa's & Co");
assert.equal(w.phone("1 (905) 555-0123"), "(905) 555-0123");
assert.equal(w.phone("905-555-012"), "");
for (const [t, m] of [["9:00 AM", 540], ["9AM", 540], ["9:30\u202fAM", 570], ["12:00 PM", 720], ["12 AM", 0], [" 9:00PM", 1260]]) assert.equal(w.clock(t), m, t);
for (const t of ["CLOSED", "", "25 PM", "By Appointment"]) assert.equal(w.clock(t), null);

const row = { gu: "https://x/store/test-pharmacy/", na: "Test Pharmacy", ct: " Aurora", rg: "Ontario", st: "1 Main St ", te: "905-555-0123",
  fi: { 0: "Compounding", 1: "English", 2: "Cannabis Education" },
  op: { 0: "9AM", 1: "6PM", 2: "9AM", 3: "6PM", 4: "9AM", 5: "6PM", 6: "9AM", 7: "6PM", 8: "9AM", 9: "6PM", 10: "**BY APPOINTMENT ONLY**", 11: "", 12: "CLOSED", 13: "" } };
const s = w.toStore(row);
assert.deepEqual([s.slug, s.city, s.region, s.phone, s.services, s.languages], ["test-pharmacy", "Aurora", "ON", "(905) 555-0123", ["Compounding"], ["English"]]);
assert.deepEqual([s.hours[0], s.hours[5], s.hours[6]], [{ open: 540, close: 1080 }, { note: "By appointment" }, { closed: true }]);
assert.equal(w.toStore({ ...row, na: "" }), null);
assert.equal(w.toStore({ ...row, na: "Cook's Pharmacy - Kitchener/Pearson Street" }).brand, "Cook's Pharmacy");
assert.equal(w.toStore({ ...row, na: "BMC Pharmacy (Chatham)" }).brand, "BMC Pharmacy");
assert.equal(w.toStore({ ...row, na: "B-Well Pharmacy" }).brand, "B-Well Pharmacy");
assert.deepEqual(w.toStore({ ...row, op: {} }).hours, []);

// Wed 2 Dec 2026: 17:59 in Toronto is open, 18:00 is not, and the same instant is still daytime in BC.
const at = (iso) => new Date(iso);
assert.equal(w.openNow(s, at("2026-12-02T17:59:00-05:00")).text, "Open now, until 6 PM");
assert.equal(w.openNow(s, at("2026-12-02T18:00:00-05:00")).text, "Closed now, opens tomorrow at 9 AM");
assert.equal(w.openNow(s, at("2026-12-05T12:00:00-05:00")).text, "Closed now, opens Monday at 9 AM");
assert.equal(w.openNow({ ...s, region: "BC" }, at("2026-12-02T18:30:00-05:00")).open, true);
assert.equal(w.openNow({ ...s, hours: [] }), null);

const stores = process.argv[2]
  ? w.parseFinder(JSON.parse(readFileSync(process.argv[2], "utf8")))
  : w.parseFinder(await (await fetch("https://wholehealthpharmacy.ca/wp-admin/admin-ajax.php?action=get_all_stores")).json());
assert.ok(stores.length > 200, `only ${stores.length} stores`);
assert.equal(new Set(stores.map((x) => x.slug)).size, stores.length, "duplicate slug");
for (const x of stores) {
  assert.ok(x.region.length === 2, x.slug);
  assert.ok(x.phone, `${x.slug} has no phone`);
  assert.ok(!/[&<>]#|&\w+;|\s$/.test(x.name + x.street), x.slug);
}
const names = (q) => w.searchStores(stores, q).map((x) => x.name);
assert.deepEqual(names("wh"), []);
assert.ok(names("cook").length >= 5);
assert.equal(names("lisas")[0], "Lisa's Wholehealth Pharmacy");
assert.equal(names("danny's")[0], "Danny's Drugstore");
assert.ok(names("pharmacy").length <= 6 && names("kitchener").length > 0);
assert.deepEqual(names("zzzzqq"), []);
console.log(`PASS: ${stores.length} stores, ${stores.filter((x) => x.hours.length).length} with hours, ${stores.filter((x) => x.services.length).length} with services`);
