"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import Callout from "@/components/ui/Callout/Callout";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import Select from "@/components/ui/Select/Select";
import DataTable from "@/components/data/DataTable/DataTable";
import { StatusBadge } from "@/components/ui/Badge/Badge";
import { IconCard, IconDashboard, IconList, IconPlus, IconSearch } from "@/components/icons";
import EmptyState from "@/components/data/EmptyState/EmptyState";
import { formatMoney } from "@/lib/utils/format";
import { PERIODS } from "@/lib/cards";
import { acceptCardTermsAction, setCardStatusAction, updateCardLimitsAction } from "@/lib/demo/actions/cards";
import CardTile, { SpendBar, cardBadge } from "./CardTile";
import CardDrawer from "./CardDrawer";
import IssueCardDialog from "@/components/domain/cards/IssueCardDialog";
import styles from "./cards.module.css";

/** Opens the card from ?card= (search results link here). Keyed so a new link re-opens. */
export default function CardsRoute(props) {
  const card = useSearchParams().get("card");
  return <CardsView key={card ?? ""} {...props} initialOpenId={card} />;
}

const periodText = (period) => PERIODS.find((p) => p.value === period)?.text ?? "";

/** The signed-in member has cards waiting for them to accept Stripe's cardholder terms. */
function TermsBanner({ count }) {
  const [busy, start] = useTransition();
  const accept = () =>
    start(async () => {
      const res = await acceptCardTermsAction();
      if (res.error) toast.error(res.error);
      else
        toast.success(res.activated === 1 ? "Your card is live" : `${res.activated} cards are live`, {
          description: "You can use them online right away.",
        });
    });
  return (
    <div className={`bm_glass ${styles.terms}`} role="region" aria-label="Cards waiting for you">
      <div className={styles.termsText}>
        <p className={styles.termsTitle}>
          {count === 1 ? "A card is waiting for you" : `${count} cards are waiting for you`}
        </p>
        <p className="bm_text_muted">
          Cards are issued by Stripe&apos;s partner bank. Before your first card works, you accept the Stripe Issuing
          cardholder terms. This is recorded with today&apos;s date and your IP address.
        </p>
      </div>
      <Button onClick={accept} loading={busy}>
        Accept terms and turn on
      </Button>
    </div>
  );
}

function CardsView({ cards, team, me, canIssue, can, issuingReady, waitingForMe, initialOpenId = null }) {
  const [status, setStatus] = useState("all");
  const [member, setMember] = useState("all");
  const [query, setQuery] = useState("");
  const [view, setView] = useState("grid");
  const [openId, setOpenId] = useState(cards.some((c) => c.id === initialOpenId) ? initialOpenId : null);
  const [cancelling, setCancelling] = useState(null);
  const [busy, startTransition] = useTransition();

  const people = useMemo(() => Object.fromEntries(team.map((p) => [p.id, p])), [team]);
  const holderOf = (c) => people[c.holderId] ?? { id: c.holderId, name: c.holderName, team: "Former member" };
  const count = (s) => cards.filter((c) => c.status === s).length;

  const shown = cards.filter((c) => {
    if (status !== "all" && c.status !== status) return false;
    if (member !== "all" && c.holderId !== member) return false;
    if (query) {
      const p = holderOf(c);
      const hay = `${c.nickname} ${c.last4} ${p.name} ${p.team}`.toLowerCase();
      if (!hay.includes(query.toLowerCase())) return false;
    }
    return true;
  });

  const run = (action, onDone) =>
    startTransition(async () => {
      const res = await action();
      if (res.error) toast.error(res.error);
      else onDone?.(res);
    });

  const toggleFreeze = (card) => {
    const next = card.status === "frozen" ? "active" : "frozen";
    run(
      () => setCardStatusAction(card.id, next),
      () =>
        toast.success(next === "frozen" ? `${card.nickname} frozen` : `${card.nickname} unfrozen`, {
          description: next === "frozen" ? "New payments are declined until you unfreeze it." : "Payments work again.",
        }),
    );
  };

  const confirmCancel = () =>
    run(
      () => setCardStatusAction(cancelling.id, "cancelled"),
      () => {
        toast.success(`${cancelling.nickname} cancelled`);
        setCancelling(null);
      },
    );

  const saveLimits = (card, limits) =>
    new Promise((resolve) =>
      startTransition(async () => {
        const res = await updateCardLimitsAction(card.id, limits);
        if (res.error) toast.error(res.error);
        else
          toast.success(`${card.nickname}: limits saved`, {
            description: `${formatMoney(limits.limit, { decimals: 0 })} ${periodText(limits.period)} · ${limits.categories.join(", ")}`,
          });
        resolve(!res.error);
      }),
    );

  const issueDialog = (label) =>
    canIssue && (
      <IssueCardDialog
        team={team}
        me={me}
        ready={issuingReady}
        trigger={<Button icon={<IconPlus size={18} />}>{label}</Button>}
      />
    );

  const columns = [
    {
      key: "card",
      header: "Card",
      render: (c) => (
        <span className={styles.listCard}>
          <span className={styles.swatch} data-color={c.color} aria-hidden />
          <span className={styles.listText}>
            <span className={`bm_truncate ${styles.listName}`}>{c.nickname}</span>
            <span className="bm_tabular bm_text_muted">•••• {c.last4}</span>
          </span>
        </span>
      ),
    },
    {
      key: "holder",
      header: "Cardholder",
      render: (c) => (
        <span className={styles.listText}>
          <span>{holderOf(c).name}</span>
          <span className="bm_text_muted">{holderOf(c).team}</span>
        </span>
      ),
    },
    { key: "spend", header: "Spent", render: (c) => <SpendBar card={c} compact /> },
    { key: "exp", header: "Expires", render: (c) => <span className="bm_tabular">{c.exp}</span> },
    {
      key: "status",
      header: "Status",
      align: "right",
      render: (c) => <StatusBadge status={cardBadge(c.status)} />,
    },
  ];

  const openCard = cards.find((c) => c.id === openId);

  const notReady = !issuingReady && canIssue && (
    <Callout>Cards open with your wallet, once your business is verified and Stripe switches cards on.</Callout>
  );

  // Brand-new account: nothing to filter yet, so one clear next step.
  if (cards.length === 0)
    return (
      <div className={styles.page}>
        {waitingForMe > 0 && <TermsBanner count={waitingForMe} />}
        <EmptyState
          icon={IconCard}
          title="No cards yet"
          description="Issue a virtual card for each ad account or team member. Cards spend from your wallet, with limits you set."
        >
          {issueDialog("Issue first card")}
        </EmptyState>
        {notReady}
      </div>
    );

  return (
    <div className={styles.page}>
      {waitingForMe > 0 && <TermsBanner count={waitingForMe} />}
      <div className={styles.head}>
        <p className={styles.headText}>
          <strong className="bm_tabular">{count("active")}</strong> active cards ·{" "}
          <span className="bm_tabular">
            {formatMoney(
              cards.filter((c) => c.status === "active").reduce((s, c) => s + c.spent, 0),
              { decimals: 0 },
            )}
          </span>{" "}
          spent this period
        </p>
        {issueDialog("Issue card")}
      </div>
      {notReady}

      <div className={`bm_glass ${styles.toolbar}`}>
        <label className={styles.search}>
          <IconSearch size={18} className={styles.searchIcon} />
          <span className="bm_sr_only">Search cards</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cards, people, teams…"
            className={styles.searchInput}
          />
        </label>
        <SegmentedControl
          label="Card status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "all", label: "All" },
            { value: "active", label: `Active ${count("active")}` },
            { value: "frozen", label: `Frozen ${count("frozen")}` },
            { value: "cancelled", label: `Cancelled ${count("cancelled")}` },
          ]}
        />
        <div className={styles.toolbarEnd}>
          <Select
            label="Cardholder"
            value={member}
            onChange={setMember}
            options={[{ value: "all", label: "All members" }, ...team.map((p) => ({ value: p.id, label: p.name }))]}
          />
          <SegmentedControl
            label="Layout"
            value={view}
            onChange={setView}
            options={[
              { value: "grid", label: <IconDashboard size={16} />, ariaLabel: "Grid view" },
              { value: "list", label: <IconList size={16} />, ariaLabel: "List view" },
            ]}
          />
        </div>
      </div>

      {shown.length === 0 ? (
        <p className={`bm_glass ${styles.empty}`}>No cards match these filters.</p>
      ) : view === "grid" ? (
        <ul className={styles.grid} aria-label="Cards">
          {shown.map((c) => (
            <li key={c.id}>
              <CardTile
                card={c}
                holder={holderOf(c)}
                can={can}
                busy={busy}
                onOpen={() => setOpenId(c.id)}
                onToggleFreeze={() => toggleFreeze(c)}
                onCancel={() => setCancelling(c)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className={`bm_glass ${styles.listPanel}`}>
          <DataTable
            caption="Cards"
            columns={columns}
            rows={shown}
            details={(c) => [
              {
                label: "Open",
                value: (
                  <Button size="sm" variant="secondary" onClick={() => setOpenId(c.id)}>
                    Card details
                  </Button>
                ),
              },
            ]}
          />
        </div>
      )}

      <CardDrawer
        key={openCard?.id ?? "none"}
        card={openCard}
        holder={openCard && holderOf(openCard)}
        can={can}
        canReveal={Boolean(openCard && (can.reveal || openCard.holderId === me))}
        busy={busy}
        open={Boolean(openCard)}
        onOpenChange={(o) => !o && setOpenId(null)}
        onToggleFreeze={() => toggleFreeze(openCard)}
        onCancel={() => setCancelling(openCard)}
        onSaveLimits={(limits) => saveLimits(openCard, limits)}
      />

      <Modal
        open={Boolean(cancelling)}
        onOpenChange={(o) => !o && !busy && setCancelling(null)}
        size="sm"
        title="Cancel this card?"
        description={
          cancelling
            ? `${cancelling.nickname}${cancelling.last4 !== "••••" ? ` •••• ${cancelling.last4}` : ""} stops working for good. Ads charging it will fail. This can't be undone.`
            : ""
        }
        footer={
          <>
            <ModalClose>
              <Button variant="ghost">Keep card</Button>
            </ModalClose>
            <Button variant="danger" onClick={confirmCancel} loading={busy}>
              Cancel card
            </Button>
          </>
        }
      />
    </div>
  );
}
