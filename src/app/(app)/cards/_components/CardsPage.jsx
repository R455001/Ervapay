"use client";

import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { RequirePermission } from "@/components/layout/AppShell/SignedInShell";
import { issuingReady, listCards, listTeam, pendingCardsFor } from "@/lib/demo/cards";
import { useCurrentUser, useDemoData } from "@/lib/demo/session";
import CardsView from "./CardsView";

function Cards() {
  const user = useCurrentUser();
  const data = useDemoData(
    () =>
      Promise.all([
        listCards(user.businessId),
        listTeam(user.businessId),
        pendingCardsFor(user),
        issuingReady(user.businessId),
      ]),
    [user.id],
  );
  if (!data) return <PageSkeleton variant="cards" />;
  const [cards, team, pending, ready] = data;
  const props = {
    team,
    me: user.id,
    canIssue: user.permissions.includes("card.issue"),
    // VyrePay's card keys: edit (limits, cancel), freeze, unfreeze, reveal.
    can: {
      edit: user.permissions.includes("card.edit"),
      freeze: user.permissions.includes("card.freeze"),
      unfreeze: user.permissions.includes("card.unfreeze"),
      reveal: user.permissions.includes("card.reveal"),
    },
    issuingReady: ready,
    waitingForMe: pending.length,
  };
  return (
    <DemoStates
      empty={<CardsView {...props} cards={[]} waitingForMe={0} />}
      skeleton={<PageSkeleton variant="cards" />}
      errorTitle="Your cards didn't load"
    >
      <CardsView {...props} cards={cards} />
    </DemoStates>
  );
}

export default function CardsPage() {
  return (
    <RequirePermission permission="card.view">
      <Cards />
    </RequirePermission>
  );
}
