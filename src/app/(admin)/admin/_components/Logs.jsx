"use client";

import { useState } from "react";
import { toast } from "sonner";
import Badge from "@/components/ui/Badge/Badge";
import Button from "@/components/ui/Button/Button";
import Drawer from "@/components/ui/Drawer/Drawer";
import Select from "@/components/ui/Select/Select";
import Tabs from "@/components/ui/Tabs/Tabs";
import CopyButton from "@/components/ui/CopyButton/CopyButton";
import Panel from "@/components/data/Panel/Panel";
import DataTable from "@/components/data/DataTable/DataTable";
import PlatformLogo from "@/components/domain/ads/PlatformLogo";
import styles from "./admin.module.css";

const AD_IDS = {
  Meta: "meta",
  Google: "google",
  TikTok: "tiktok",
  Pinterest: "pinterest",
  LinkedIn: "linkedin",
  Snapchat: "snapchat",
};
const isError = (l) => l.status >= 400;
const TYPES = [
  { value: "api", label: "API calls" },
  { value: "webhook", label: "Webhooks" },
  { value: "email", label: "Emails" },
];

function StatusBadge({ log }) {
  if (log.type === "email") {
    return (
      <Badge tone={isError(log) ? "danger" : "success"} dot>
        {isError(log) ? "Bounced" : "Delivered"}
      </Badge>
    );
  }
  return (
    <Badge tone={isError(log) ? "danger" : "success"} dot>
      <span className="bm_tabular">{log.status}</span>
    </Badge>
  );
}

function Provider({ name }) {
  return (
    <span className={styles.row}>
      {AD_IDS[name] && <PlatformLogo id={AD_IDS[name]} size={22} />}
      {name}
    </span>
  );
}

function Payload({ title, body }) {
  return (
    <section className={styles.section}>
      <div className={styles.preHead}>
        <h3 className={styles.sectionTitle}>{title}</h3>
        <CopyButton value={body} label={`Copy ${title.toLowerCase()}`} />
      </div>
      <pre className={styles.pre}>{body}</pre>
    </section>
  );
}

function Inspector({ log, onRetry, onClose }) {
  const canRetry = log.type !== "email" && isError(log);
  return (
    <Drawer
      open
      onOpenChange={(v) => !v && onClose()}
      title={
        log.type === "email"
          ? `Email · ${log.endpoint}`
          : `${log.provider} ${log.type === "webhook" ? "webhook" : "API call"}`
      }
      footer={
        canRetry && (
          <div className={styles.drawerFooter}>
            <Button onClick={() => onRetry(log)}>{log.type === "webhook" ? "Retry webhook" : "Retry call"}</Button>
          </div>
        )
      }
    >
      <div className={styles.sections}>
        <div className={styles.row}>
          <StatusBadge log={log} />
          {log.retries > 0 && <Badge tone="warning">{log.retries} retries</Badge>}
        </div>
        <dl className={styles.facts}>
          <div className={`${styles.fact} ${styles.factWide}`}>
            <dt className={styles.factLabel}>{log.type === "email" ? "Template" : "Endpoint"}</dt>
            <dd className={log.type === "email" ? undefined : styles.code}>{log.endpoint}</dd>
          </div>
          <div className={styles.fact}>
            <dt className={styles.factLabel}>Trace ID</dt>
            <dd className={styles.row}>
              <span className={styles.code}>{log.trace}</span>
              <CopyButton value={log.trace} label="Copy trace ID" />
            </dd>
          </div>
          <div className={styles.fact}>
            <dt className={styles.factLabel}>Time (UTC)</dt>
            <dd className="bm_tabular">Today, {log.time}</dd>
          </div>
          <div className={styles.fact}>
            <dt className={styles.factLabel}>Took</dt>
            <dd className="bm_tabular">{log.ms.toLocaleString("en-US")} ms</dd>
          </div>
          <div className={styles.fact}>
            <dt className={styles.factLabel}>Agency</dt>
            <dd>{log.agency}</dd>
          </div>
        </dl>
        {canRetry && (
          <p className={styles.muted}>
            Retrying sends the same request with the same idempotency key, so it can’t create a second campaign or
            charge twice.
          </p>
        )}
        <Payload title="Request" body={log.request} />
        <Payload title="Response" body={log.response} />
      </div>
    </Drawer>
  );
}

function LogTable({ logs, onOpen }) {
  const [provider, setProvider] = useState("all");
  const [result, setResult] = useState("all");
  const providers = [...new Set(logs.map((l) => l.provider))];
  const rows = logs.filter(
    (l) =>
      (provider === "all" || l.provider === provider) &&
      (result === "all" || (result === "errors" ? isError(l) : !isError(l))),
  );

  const columns = [
    { key: "time", header: "Time (UTC)", render: (l) => <span className={styles.code}>{l.time}</span> },
    { key: "provider", header: "Provider", render: (l) => <Provider name={l.provider} /> },
    {
      key: "endpoint",
      header: logs[0]?.type === "email" ? "Email" : "Endpoint",
      render: (l) => (
        <button type="button" className={`${styles.strongLink} ${styles.endpoint}`} onClick={() => onOpen(l.id)}>
          {l.type === "email" ? (
            l.endpoint
          ) : (
            <>
              <span className={`${styles.code} ${styles.method}`}>{l.method}</span>{" "}
              <span className={styles.code}>{l.endpoint}</span>
            </>
          )}
        </button>
      ),
    },
    { key: "status", header: "Result", render: (l) => <StatusBadge log={l} /> },
    {
      key: "ms",
      header: "Took",
      align: "right",
      render: (l) => <span className="bm_tabular">{l.ms.toLocaleString("en-US")} ms</span>,
    },
    { key: "agency", header: "Agency", render: (l) => l.agency },
  ];

  return (
    <div className={styles.sections}>
      <div className={styles.row}>
        <Select
          label="Provider"
          value={provider}
          onChange={setProvider}
          options={[{ value: "all", label: "All providers" }, ...providers.map((p) => ({ value: p, label: p }))]}
        />
        <Select
          label="Result"
          value={result}
          onChange={setResult}
          options={[
            { value: "all", label: "All results" },
            { value: "errors", label: "Errors only" },
            { value: "ok", label: "Successful" },
          ]}
        />
      </div>
      <DataTable
        caption="Log entries"
        columns={columns}
        rows={rows}
        pagination
        emptyMessage="No entries match these filters."
      />
    </div>
  );
}

/** H4 — API calls, webhooks and emails, with a payload inspector. */
export default function Logs({ initialLogs }) {
  const [logs, setLogs] = useState(initialLogs);
  const [openId, setOpenId] = useState(null);
  const open = logs.find((l) => l.id === openId);

  function retry(log) {
    setLogs((list) =>
      list.map((l) =>
        l.id === log.id
          ? { ...l, status: 200, retries: (l.retries ?? 0) + 1, response: JSON.stringify({ ok: true }, null, 2) }
          : l,
      ),
    );
    toast.success(`${log.provider} ${log.type === "webhook" ? "webhook" : "call"} retried`, {
      description: "It went through this time.",
    });
  }

  return (
    <div className={styles.page}>
      <p className={styles.headText}>
        Every call to Stripe and the ad platforms, every webhook we receive and every email we send. Last 24 hours.
      </p>
      <Panel title="Logs">
        <Tabs
          label="Log type"
          tabs={TYPES.map((t) => {
            const list = logs.filter((l) => l.type === t.value);
            return {
              value: t.value,
              label: t.label,
              count: list.filter(isError).length ? `${list.filter(isError).length} failed` : list.length,
              content: <LogTable logs={list} onOpen={setOpenId} />,
            };
          })}
        />
      </Panel>
      {open && <Inspector key={open.id} log={open} onRetry={retry} onClose={() => setOpenId(null)} />}
    </div>
  );
}
