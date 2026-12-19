"use client";

import PlatformLogo from "@/components/domain/ads/PlatformLogo";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import Badge from "@/components/ui/Badge/Badge";
import Switch from "@/components/ui/Switch/Switch";
import Menu from "@/components/ui/Menu/Menu";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import StatCard from "@/components/data/StatCard/StatCard";
import DataTable from "@/components/data/DataTable/DataTable";
import EmptyState from "@/components/data/EmptyState/EmptyState";
import {
  IconChevronRight,
  IconMegaphone,
  IconPlus,
  IconSearch,
  IconTrendUp,
  IconCheck,
  IconCard,
} from "@/components/icons";
import { AD_PLATFORMS, platformById } from "@/lib/ads/platforms";
import { AD_STATUS, canToggle } from "@/lib/ads/status";
import { AD_GROUP_NAME } from "@/lib/dev/demo-ads";
import { useBuiltCampaigns } from "@/lib/stores/ads";
import { useClientReady } from "@/lib/hooks/useClientReady";
import { formatMoney, formatNumber } from "@/lib/utils/format";
import styles from "./campaigns.module.css";

const money = (v) => (v == null ? "—" : formatMoney(v));
const roasText = (v) => (v == null ? "—" : `${v.toFixed(2)}×`);
const capital = (s) => s[0].toUpperCase() + s.slice(1);

/** Replace one node anywhere in the tree. */
function mapTree(nodes, id, fn) {
  return nodes.map((n) => (n.id === id ? fn(n) : n.children ? { ...n, children: mapTree(n.children, id, fn) } : n));
}

const matches = (n, q) => n.name.toLowerCase().includes(q) || (n.children ?? []).some((c) => matches(c, q));

export default function Campaigns({ initialCampaigns }) {
  const router = useRouter();
  const ready = useClientReady();
  const built = useBuiltCampaigns((s) => s.built);
  const [state, setCampaigns] = useState(initialCampaigns);
  // Campaigns built in this tab (drafts, sent for review) come first.
  const campaigns = useMemo(
    () => (ready ? [...built.filter((b) => !state.some((c) => c.id === b.id)), ...state] : state),
    [ready, built, state],
  );
  const [status, setStatus] = useState("all");
  const [platform, setPlatform] = useState("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(() => new Set(["k1", "k1g1"]));

  const q = query.trim().toLowerCase();
  const count = (s) => campaigns.filter((c) => c.status === s).length;
  const live = campaigns.filter((c) => c.spend > 0);
  const totals = live.reduce(
    (t, c) => ({ spend: t.spend + c.spend, results: t.results + c.results, revenue: t.revenue + c.revenue }),
    { spend: 0, results: 0, revenue: 0 },
  );

  // Flatten the visible tree: campaigns that pass the filters, plus open children.
  const rows = useMemo(() => {
    const out = [];
    const walk = (node, depth, campaign) => {
      out.push({ ...node, depth, campaign });
      const expanded = open.has(node.id) || (q && (node.children ?? []).some((c) => matches(c, q)));
      if (expanded)
        for (const child of node.children ?? [])
          if (!q || matches(child, q) || matches(node, q)) walk(child, depth + 1, campaign);
    };
    for (const c of campaigns) {
      if (status !== "all" && c.status !== status) continue;
      if (platform !== "all" && c.platform !== platform) continue;
      if (q && !matches(c, q)) continue;
      walk(c, 0, c);
    }
    return out;
  }, [campaigns, status, platform, q, open]);

  const toggleOpen = (id) =>
    setOpen((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  function setNodeStatus(row, on) {
    setCampaigns((list) =>
      mapTree(list, row.id, (n) => ({ ...n, status: on ? "active" : "paused", pausedBy: undefined })),
    );
    toast.success(`${row.name} ${on ? "turned on" : "paused"}`, {
      description: `Sent to ${platformById(row.campaign.platform)?.label}. It can take a few minutes to apply.`,
    });
  }

  function duplicate(c) {
    const copy = {
      ...c,
      id: `${c.id}-copy-${Date.now()}`,
      name: `${c.name} (copy)`,
      status: "draft",
      spend: 0,
      results: 0,
      revenue: 0,
      cpa: null,
      roas: null,
    };
    setCampaigns((list) => [copy, ...list]);
    toast.success("Draft created", { description: copy.name });
  }

  const groupWord = (row) => AD_GROUP_NAME[row.campaign.platform] ?? "ad group";

  const columns = [
    {
      key: "name",
      header: "Name",
      render: (r) => (
        <span className={styles.nameCell} style={{ "--depth": r.depth }}>
          {r.children?.length ? (
            <button
              type="button"
              className={styles.expand}
              aria-expanded={open.has(r.id)}
              aria-label={`${open.has(r.id) ? "Hide" : "Show"} ${r.level === "campaign" ? `${groupWord(r)}s` : "ads"} in ${r.name}`}
              onClick={() => toggleOpen(r.id)}
            >
              <IconChevronRight size={14} />
            </button>
          ) : (
            <span className={styles.expandSpace} aria-hidden />
          )}
          {r.level === "campaign" ? (
            <PlatformLogo id={r.platform} size={28} />
          ) : (
            <span className={styles.level}>{r.level === "group" ? capital(groupWord(r)) : "Ad"}</span>
          )}
          <span className={styles.nameText}>
            <span className={r.level === "campaign" ? styles.campaignName : styles.childName}>{r.name}</span>
            {r.level === "campaign" && (
              <span className={styles.sub}>
                {platformById(r.platform)?.label}
                {r.status === "draft" && (
                  <>
                    {" · "}
                    <Link href={`/client/ads/campaigns/new?draft=${r.id}`} className={styles.link}>
                      Continue editing
                    </Link>
                  </>
                )}
                {r.pausedBy && ` · ${r.pausedBy}`}
              </span>
            )}
            {r.reason && <span className={styles.reason}>{r.reason}</span>}
          </span>
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <Badge tone={AD_STATUS[r.status]?.tone} dot>
          {AD_STATUS[r.status]?.label ?? r.status}
        </Badge>
      ),
    },
    {
      key: "budget",
      header: "Budget",
      align: "right",
      render: (r) =>
        r.budget ? (
          <span className="bm_tabular">
            {formatMoney(r.budget.amount, { decimals: 0 })}
            <span className="bm_text_muted">/{r.budget.type === "daily" ? "day" : "total"}</span>
          </span>
        ) : (
          <span className="bm_text_muted">—</span>
        ),
    },
    {
      key: "spend",
      header: "Spend",
      align: "right",
      render: (r) => <span className="bm_tabular">{r.spend ? formatMoney(r.spend) : "—"}</span>,
    },
    {
      key: "results",
      header: "Results",
      align: "right",
      render: (r) => <span className="bm_tabular">{r.results ? formatNumber(r.results) : "—"}</span>,
    },
    {
      key: "cpa",
      header: "CPA",
      align: "right",
      render: (r) => <span className="bm_tabular">{money(r.cpa)}</span>,
    },
    {
      key: "roas",
      header: "ROAS",
      align: "right",
      render: (r) => <span className="bm_tabular">{roasText(r.roas)}</span>,
    },
    {
      key: "on",
      header: <span className="bm_sr_only">On or off</span>,
      align: "right",
      render: (r) =>
        canToggle(r.status) ? (
          <Switch checked={r.status === "active"} onChange={(on) => setNodeStatus(r, on)} aria-label={`${r.name} on`} />
        ) : null,
    },
    {
      key: "menu",
      header: <span className="bm_sr_only">Actions</span>,
      align: "right",
      render: (r) =>
        r.level === "campaign" ? (
          <Menu
            label={`Actions for ${r.name}`}
            items={[
              {
                label: r.status === "draft" ? "Continue editing" : "Edit",
                onSelect: () => router.push(`/client/ads/campaigns/new?draft=${r.id}`),
              },
              { label: "Duplicate", onSelect: () => duplicate(r) },
              "separator",
              {
                label: "Delete draft",
                tone: "danger",
                disabled: r.status !== "draft",
                onSelect: () => {
                  setCampaigns((list) => list.filter((c) => c.id !== r.id));
                  toast.success("Draft deleted");
                },
              },
            ]}
          />
        ) : null,
    },
  ];

  if (!campaigns.length)
    return (
      <EmptyState
        icon={IconMegaphone}
        title="No campaigns yet"
        description="Build your first campaign here and publish it to Meta, Google, TikTok, Pinterest, LinkedIn or Snapchat."
      >
        <Button href="/client/ads/campaigns/new" icon={<IconPlus size={18} />}>
          Create campaign
        </Button>
      </EmptyState>
    );

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <p className={styles.headText}>Campaigns you run on every connected platform. Turn things on or off here.</p>
        <Button href="/client/ads/campaigns/new" icon={<IconPlus size={18} />}>
          Create campaign
        </Button>
      </div>

      <section className={styles.kpis} aria-label="This month">
        <StatCard label="Spend this month" value={formatMoney(totals.spend)} icon={IconCard} />
        <StatCard
          label="Results"
          value={formatNumber(totals.results)}
          icon={IconCheck}
          glow="success"
          note="Purchases, leads and clicks"
        />
        <StatCard
          label="CPA"
          value={formatMoney(totals.spend / totals.results)}
          icon={IconMegaphone}
          glow="info"
          note="Cost per result"
        />
        <StatCard
          label="ROAS"
          value={roasText(totals.revenue / totals.spend)}
          icon={IconTrendUp}
          note="Revenue ÷ spend"
        />
      </section>

      <section className={`bm_glass ${styles.panel}`} aria-label="Campaigns">
        <div className={styles.toolbar}>
          <label className={styles.search}>
            <IconSearch size={18} className={styles.searchIcon} />
            <span className="bm_sr_only">Search campaigns, ad groups and ads</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search campaigns, ad groups or ads…"
              className={styles.searchInput}
            />
          </label>
          <SegmentedControl
            label="Campaign status"
            value={status}
            onChange={(v) => v && setStatus(v)}
            options={[
              { value: "all", label: "All" },
              { value: "active", label: `Active ${count("active")}` },
              { value: "paused", label: `Paused ${count("paused")}` },
              { value: "draft", label: `Draft ${count("draft")}` },
              { value: "in_review", label: `In review ${count("in_review")}` },
            ]}
          />
        </div>
        <div className={styles.chips} role="group" aria-label="Platform">
          {[{ id: "all", label: "All platforms" }, ...AD_PLATFORMS].map((p) => {
            const n = p.id === "all" ? campaigns.length : campaigns.filter((c) => c.platform === p.id).length;
            return (
              <button
                key={p.id}
                type="button"
                className={styles.chip}
                aria-pressed={platform === p.id}
                onClick={() => setPlatform(p.id)}
                disabled={p.id !== "all" && n === 0}
              >
                {p.id !== "all" && <PlatformLogo id={p.id} size={18} />}
                {p.label} <span className="bm_tabular bm_text_muted">{n}</span>
              </button>
            );
          })}
        </div>
        <DataTable
          caption="Campaigns, ad groups and ads"
          columns={columns}
          rows={rows}
          emptyMessage="No campaigns match these filters."
        />
      </section>
    </div>
  );
}
