/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  // UI-only demo: the signed-in areas render in the browser (demo user + data
  // live there), so dev's instant-navigation check would flag every page as a
  // "dropped segment". Validate only segments that opt in with `instant`.
  experimental: {
    instantInsights: { validationLevel: "manual-warning" },
  },

  // "/" has no page of its own. Redirecting here (before rendering) instead of
  // in a page keeps dev's instant-navigation check happy. The Role dropdown
  // (demo bar) decides whose app you see.
  redirects() {
    return [
      { source: "/", destination: "/dashboard", permanent: false },
      // The old 6-step KYB wizard → the single demo form.
      {
        source: "/onboarding/:step(business|address|people|documents|details|agreements)",
        destination: "/onboarding",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
