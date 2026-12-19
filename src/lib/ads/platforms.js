/**
 * Ad platforms clients can connect (REBUILD_PLAN §0.3). Logos:
 * components/icons/brands + components/domain/ads/PlatformLogo.
 */
export const AD_PLATFORMS = [
  { id: "meta", blurb: "Feed, Stories and Reels on Facebook and Instagram.", label: "Meta" },
  { id: "google", blurb: "Search, YouTube and Performance Max.", label: "Google" },
  { id: "tiktok", blurb: "Short videos in the For You feed.", label: "TikTok" },
  { id: "pinterest", blurb: "Shopping pins and catalog ads.", label: "Pinterest" },
  { id: "linkedin", blurb: "B2B audiences by job title and company.", label: "LinkedIn" },
  { id: "snapchat", blurb: "Full-screen video and Story ads.", label: "Snapchat" },
];

export const platformById = (id) => AD_PLATFORMS.find((p) => p.id === id);
