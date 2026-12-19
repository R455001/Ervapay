"use client"; // Error boundaries must be Client Components

import "@/styles/tokens.css";
import "@/styles/globals.css";
import "@/styles/utilities.css";
import ErrorState from "@/components/data/ErrorState/ErrorState";

/**
 * The root layout itself failed. Replaces the whole document, so it brings
 * its own <html>, <body> and styles (theme colors fall back to the defaults).
 */
export default function GlobalError({ error, retry }) {
  const digest = error instanceof Error ? error.digest : undefined;
  return (
    <html lang="en">
      <body>
        <title>Something went wrong · BizzMoney</title>
        <main style={{ display: "grid", minHeight: "100dvh", padding: "var(--shell-gap)" }}>
          <ErrorState
            title="BizzMoney didn't load"
            description="Something went wrong on our side. Your money and cards are not affected."
            onRetry={() => retry()}
            reference={digest}
          />
        </main>
      </body>
    </html>
  );
}
