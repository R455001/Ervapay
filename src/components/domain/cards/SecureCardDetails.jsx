"use client";

import { useEffect, useState } from "react";
import Callout from "@/components/ui/Callout/Callout";
import CopyButton from "@/components/ui/CopyButton/CopyButton";
import { Skeleton } from "@/components/data/Skeleton/Skeleton";
import { cardRevealAction } from "@/lib/demo/actions/cards";
import styles from "./SecureCardDetails.module.css";

/**
 * Full card number, expiry and CVC — demo digits from the mock cards service.
 * (The real app rendered these in Stripe Issuing Elements iframes, so the
 * numbers never passed through BizzMoney.) Loaded only while the panel is open.
 */
export default function SecureCardDetails({ cardId }) {
  const [state, setState] = useState({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    cardRevealAction(cardId)
      .then((res) => {
        if (cancelled) return;
        setState(res.error ? { status: "error", message: res.error } : { status: "ready", ...res });
      })
      .catch(() => !cancelled && setState({ status: "error", message: "The card details didn't load." }));
    return () => {
      cancelled = true;
    };
  }, [cardId]);

  if (state.status === "error") return <Callout tone="warning">{state.message}</Callout>;

  return (
    <section className={styles.panel} aria-label="Card number, expiry and CVC" aria-busy={state.status === "loading"}>
      {state.status === "loading" && (
        <div className={styles.loading}>
          <Skeleton height={24} />
          <Skeleton height={24} width="60%" />
        </div>
      )}
      <div className={styles.grid} data-ready={state.status === "ready" || undefined}>
        <div className={styles.full}>
          <span className={styles.label}>Card number</span>
          <div className={styles.row}>
            <span className={styles.value}>{state.number}</span>
            {state.number && <CopyButton value={state.number.replaceAll(" ", "")} label="Card number" />}
          </div>
        </div>
        <div>
          <span className={styles.label}>Expires</span>
          <span className={styles.value}>{state.exp}</span>
        </div>
        <div>
          <span className={styles.label}>CVC</span>
          <span className={styles.value}>{state.cvc}</span>
        </div>
      </div>
      <p className={styles.note}>Demo card details. Hidden again when you close this panel.</p>
    </section>
  );
}
