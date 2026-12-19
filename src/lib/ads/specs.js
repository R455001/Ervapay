/**
 * Campaign-builder rules that don't depend on demo data: placements, ad
 * formats, text limits and creative specs per platform. BE-5 keeps the same
 * rules server-side and re-checks them before publishing.
 */

export const PLACEMENTS = {
  meta: ["Feeds", "Stories", "Reels", "Audience Network"],
  google: ["Search", "YouTube", "Display", "Gmail"],
  tiktok: ["For You feed", "Search results"],
  pinterest: ["Home feed", "Search", "Related pins"],
  linkedin: ["Feed", "Messaging", "Audience Network"],
  snapchat: ["Stories", "Spotlight", "Discover"],
};

export const FORMATS = [
  { id: "image", label: "Single image" },
  { id: "video", label: "Video" },
  { id: "carousel", label: "Carousel" },
];

export const CTAS = ["Shop now", "Learn more", "Sign up", "Get offer", "Book now", "Download"];

/** Text limits: `show` = what fits before the platform cuts it off; `max` = hard limit. */
export const TEXT_LIMITS = {
  primary: { show: 125, max: 2200 },
  headline: { show: 40, max: 255 },
  description: { show: 30, max: 255 },
};

const ratioOf = (w, h) => {
  const r = w / h;
  if (Math.abs(r - 1) < 0.02) return "1:1";
  if (Math.abs(r - 0.8) < 0.02) return "4:5";
  if (Math.abs(r - 9 / 16) < 0.02) return "9:16";
  if (Math.abs(r - 16 / 9) < 0.02) return "16:9";
  return `${w}×${h}`;
};
export { ratioOf };

/**
 * Does a creative fit a placement view? Returns { ok, warning }.
 * view "feed": 1:1 or 4:5; "stories": 9:16. Short side must be ≥ 1080 px
 * for feed and ≥ 1080 wide for stories; videos up to 60 s.
 */
export function checkCreative(c, view = "feed") {
  const ratio = ratioOf(c.w, c.h);
  const short = Math.min(c.w, c.h);
  if (short < 600) return { ok: false, warning: "Too small — upload at least 1080 px" };
  if (view === "feed" && !["1:1", "4:5"].includes(ratio))
    return { ok: false, warning: `${ratio} isn't a feed size — use 1:1 or 4:5` };
  if (view === "stories" && ratio !== "9:16") return { ok: false, warning: `${ratio} isn't a Stories size — use 9:16` };
  if (short < 1080) return { ok: true, warning: "Below 1080 px — may look soft" };
  if (c.type === "video" && c.duration > 60) return { ok: false, warning: "Longer than 60 seconds" };
  return { ok: true, warning: null };
}

// ---------- Audience estimate (demo stand-in for the platform's reach API) ----------
export const LOCATIONS = [
  { id: "US", label: "United States", people: 240e6 },
  { id: "CA", label: "Canada", people: 31e6 },
  { id: "GB", label: "United Kingdom", people: 54e6 },
  { id: "AU", label: "Australia", people: 21e6 },
  { id: "DE", label: "Germany", people: 69e6 },
];

export const INTERESTS = [
  { id: "outdoor", label: "Outdoor recreation", share: 0.11 },
  { id: "camping", label: "Camping & hiking", share: 0.08 },
  { id: "winter", label: "Winter sports", share: 0.05 },
  { id: "fashion", label: "Sustainable fashion", share: 0.04 },
  { id: "running", label: "Running", share: 0.07 },
  { id: "travel", label: "Adventure travel", share: 0.06 },
];

export const AGES = ["18", "25", "35", "45", "55", "65+"];

/** Rough reach range from targeting. Platforms return the real number (BE-5). */
export function estimateAudience({ locations, ageMin, ageMax, gender, interests }) {
  const people = LOCATIONS.filter((l) => locations.includes(l.id)).reduce((s, l) => s + l.people, 0);
  const lo = AGES.indexOf(ageMin);
  const hi = AGES.indexOf(ageMax);
  const ageShare = lo >= 0 && hi >= lo ? Math.min(1, (hi - lo + 1) / AGES.length + 0.05) : 0;
  const genderShare = gender === "all" ? 1 : 0.5;
  const interestShare = interests.length
    ? Math.min(
        0.5,
        INTERESTS.filter((i) => interests.includes(i.id)).reduce((s, i) => s + i.share, 0),
      )
    : 0.6;
  const mid = people * 0.7 * ageShare * genderShare * interestShare; // ~70% are on ad platforms
  return { low: Math.round(mid * 0.88), high: Math.round(mid * 1.12) };
}

export const compactPeople = (n) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(n);
