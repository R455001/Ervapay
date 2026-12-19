"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import ErrorState from "@/components/data/ErrorState/ErrorState";

/** A page inside the app shell failed. The sidebar and top bar stay usable. */
export default function AppError({ error, retry }) {
  useEffect(() => {
    // BE-7: send to error reporting.
    console.error(error);
  }, [error]);

  const digest = error instanceof Error ? error.digest : undefined;
  return <ErrorState onRetry={() => retry()} reference={digest} />;
}
