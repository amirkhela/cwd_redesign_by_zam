import googleRating from "./google-rating.json";

type Recent = { months: number; rating: number; reviewCount: number; readOn: string };

const MIN_REVIEWS = 10;

/**
 * The Google average over the last 12 months, for showing BESIDE the all-time rating, never
 * instead of it. BST_VID_MAKER functions/review_watch/cwd_recent.py works it out from the full
 * Toronto listing and writes the `recent` block; the block is absent when there is no good read.
 * undefined = print nothing: too few reviews to mean much, or not better than all-time.
 * Never put this in schema or a page title: Google's own rating is the all-time one.
 */
export function recentRating() {
  const recent = (googleRating as { recent?: Recent }).recent;
  if (!recent || recent.reviewCount < MIN_REVIEWS || recent.rating <= googleRating.rating) return undefined;
  return {
    rating: recent.rating.toFixed(1),
    label: `Last ${recent.months} months, ${recent.reviewCount} client reviews`,
    readOn: new Date(`${recent.readOn}T12:00:00Z`).toLocaleDateString("en-CA", {
      year: "numeric", month: "short", day: "numeric", timeZone: "UTC",
    }),
  };
}
