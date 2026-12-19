"use client";

import { useState } from "react";
import { toast } from "sonner";
import Badge from "@/components/ui/Badge/Badge";
import Button from "@/components/ui/Button/Button";
import Drawer from "@/components/ui/Drawer/Drawer";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import Field from "@/components/ui/Field/Field";
import TextInput from "@/components/ui/TextInput/TextInput";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import Callout from "@/components/ui/Callout/Callout";
import Panel from "@/components/data/Panel/Panel";
import DataTable from "@/components/data/DataTable/DataTable";
import { IconClock, IconDocument } from "@/components/icons";
import styles from "../_components/admin.module.css";

const STATUS = {
  new: { tone: "info", label: "New" },
  in_review: { tone: "brand", label: "In review" },
  waiting: { tone: "warning", label: "Waiting on agency" },
};

const waitTone = (h) => (h > 48 ? "danger" : h >= 24 ? "warning" : "neutral");
const DOC_CHOICES = [
  { value: "match", label: "Matches" },
  { value: "mismatch", label: "Doesn't match" },
];

function ReasonDialog({ kind, item, onDone, onClose }) {
  const [text, setText] = useState("");
  const reject = kind === "reject";
  return (
    <Modal
      open
      onOpenChange={(v) => !v && onClose()}
      title={reject ? `Reject ${item.agency}?` : `Ask ${item.agency} for more information`}
      footer={
        <>
          <ModalClose>
            <Button variant="secondary">Cancel</Button>
          </ModalClose>
          <Button variant={reject ? "danger" : "primary"} disabled={!text.trim()} onClick={() => onDone(text.trim())}>
            {reject ? "Reject application" : "Send request"}
          </Button>
        </>
      }
    >
      <Field
        label={reject ? "Reason (sent to the agency)" : "What do you need from them?"}
        hint={
          reject ? "They can't open a wallet or issue cards after this." : "The application waits until they reply."
        }
      >
        {(a11y) => (
          <TextInput
            placeholder={
              reject ? "e.g. The EIN letter doesn't match the legal name" : "e.g. A clearer photo of the owner's ID"
            }
            {...a11y}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        )}
      </Field>
    </Modal>
  );
}

function Review({ item, onDecide, onClose }) {
  const [docs, setDocs] = useState({});
  const [dialog, setDialog] = useState(null);
  const checked = item.documents.filter((d) => docs[d.id]).length;
  const mismatched = item.documents.filter((d) => docs[d.id] === "mismatch");
  const pendingOwners = item.owners.filter((o) => o.id !== "verified");
  const canApprove = checked === item.documents.length && !mismatched.length && !pendingOwners.length;

  return (
    <>
      <Drawer
        open
        onOpenChange={(v) => !v && onClose()}
        title={item.agency}
        footer={
          <div className={styles.drawerFooter}>
            <Button variant="danger" onClick={() => setDialog("reject")}>
              Reject
            </Button>
            <Button variant="secondary" onClick={() => setDialog("info")}>
              Ask for info
            </Button>
            <Button disabled={!canApprove} onClick={() => onDecide(item, "approved")}>
              Approve KYB
            </Button>
          </div>
        }
      >
        <div className={styles.sections}>
          <div className={styles.row}>
            <Badge tone={STATUS[item.status].tone} dot>
              {STATUS[item.status].label}
            </Badge>
            <span className={styles.muted}>
              {item.id.toUpperCase()} · submitted {item.submitted}
            </span>
          </div>

          {item.flags.length > 0 && <Callout tone="warning">Check first: {item.flags.join(" · ")}</Callout>}

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Business</h3>
            <dl className={styles.facts}>
              <div className={styles.fact}>
                <dt className={styles.factLabel}>Legal name</dt>
                <dd>{item.agency}</dd>
              </div>
              <div className={styles.fact}>
                <dt className={styles.factLabel}>Doing business as</dt>
                <dd>{item.dba ?? "—"}</dd>
              </div>
              <div className={styles.fact}>
                <dt className={styles.factLabel}>EIN</dt>
                <dd className="bm_tabular">{item.ein}</dd>
              </div>
              <div className={styles.fact}>
                <dt className={styles.factLabel}>Entity type</dt>
                <dd>{item.type}</dd>
              </div>
              <div className={`${styles.fact} ${styles.factWide}`}>
                <dt className={styles.factLabel}>Registered address</dt>
                <dd>{item.address}</dd>
              </div>
              <div className={`${styles.fact} ${styles.factWide}`}>
                <dt className={styles.factLabel}>Website</dt>
                <dd>{item.domain}</dd>
              </div>
            </dl>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Owners with 25% or more</h3>
            <ul className={styles.list}>
              {item.owners.map((o) => (
                <li key={o.name} className={styles.item}>
                  <span className={styles.stack}>
                    <strong>{o.name}</strong>
                    <span className={styles.muted}>
                      {o.role} · {o.share}%
                    </span>
                  </span>
                  <Badge tone={o.id === "verified" ? "success" : "warning"} dot>
                    {o.id === "verified" ? "ID verified" : "ID check pending"}
                  </Badge>
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>
              Documents · {checked} of {item.documents.length} checked
            </h3>
            <ul className={styles.list}>
              {item.documents.map((d) => (
                <li key={d.id} className={styles.item}>
                  <span className={styles.row}>
                    <IconDocument size={18} aria-hidden />
                    <span className={styles.stack}>
                      <strong>{d.name}</strong>
                      <span className={styles.muted}>{d.meta}</span>
                    </span>
                  </span>
                  <SegmentedControl
                    label={`${d.name}: does it match the application?`}
                    options={DOC_CHOICES}
                    value={docs[d.id] ?? ""}
                    onChange={(v) => setDocs((s) => ({ ...s, [d.id]: v }))}
                  />
                </li>
              ))}
            </ul>
          </section>

          {!canApprove && (
            <p className={styles.muted}>
              {pendingOwners.length
                ? "Approve unlocks when every owner's ID is verified and every document matches."
                : mismatched.length
                  ? "A document doesn't match — ask the agency for a new one or reject."
                  : "Check every document to approve."}
            </p>
          )}
        </div>
      </Drawer>

      {dialog && (
        <ReasonDialog
          kind={dialog}
          item={item}
          onClose={() => setDialog(null)}
          onDone={(text) => {
            setDialog(null);
            onDecide(item, dialog === "reject" ? "rejected" : "waiting", text);
          }}
        />
      )}
    </>
  );
}

/** H2 — KYB queue: oldest waits first; open a row to review and decide. */
export default function KybQueue({ initialQueue, done }) {
  const [queue, setQueue] = useState(initialQueue);
  const [counts, setCounts] = useState(done);
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState(null);
  const open = queue.find((q) => q.id === openId);

  const count = (s) => queue.filter((q) => q.status === s).length;
  const filters = [
    { value: "all", label: `All ${queue.length}` },
    { value: "new", label: `New ${count("new")}` },
    { value: "in_review", label: `In review ${count("in_review")}` },
    { value: "waiting", label: `Waiting ${count("waiting")}` },
  ];
  const rows = queue.filter((q) => filter === "all" || q.status === filter).sort((a, b) => b.waitHours - a.waitHours);

  function decide(item, outcome, text) {
    if (outcome === "waiting") {
      setQueue((q) => q.map((x) => (x.id === item.id ? { ...x, status: "waiting" } : x)));
      toast.success(`Request sent to ${item.agency}`, { description: text });
    } else {
      setQueue((q) => q.filter((x) => x.id !== item.id));
      setCounts((c) => ({ ...c, [outcome]: c[outcome] + 1 }));
      toast.success(outcome === "approved" ? `${item.agency} approved` : `${item.agency} rejected`, {
        description: outcome === "approved" ? "They can now add money and invite clients." : text,
      });
    }
    setOpenId(null);
  }

  const columns = [
    {
      key: "agency",
      header: "Agency",
      render: (q) => (
        <span className={styles.stack}>
          <button type="button" className={styles.strongLink} onClick={() => setOpenId(q.id)}>
            {q.agency}
          </button>
          <span className={styles.muted}>{q.type}</span>
        </span>
      ),
    },
    { key: "submitted", header: "Submitted", render: (q) => q.submitted },
    {
      key: "wait",
      header: "Waiting",
      render: (q) => (
        <Badge tone={waitTone(q.waitHours)}>
          <span className={styles.wait}>
            <IconClock size={12} aria-hidden />
            {q.waitHours} h
          </span>
        </Badge>
      ),
    },
    {
      key: "flags",
      header: "Flags",
      render: (q) =>
        q.flags.length ? (
          <span className={styles.flags}>
            {q.flags.map((f) => (
              <Badge key={f} tone="warning">
                {f}
              </Badge>
            ))}
          </span>
        ) : (
          <span className="bm_text_muted">None</span>
        ),
    },
    {
      key: "status",
      header: "Status",
      render: (q) => (
        <Badge tone={STATUS[q.status].tone} dot>
          {STATUS[q.status].label}
        </Badge>
      ),
    },
    {
      key: "assignee",
      header: "Reviewer",
      render: (q) => q.assignee ?? <span className="bm_text_muted">Unassigned</span>,
    },
  ];

  return (
    <div className={styles.page}>
      <p className={styles.headText}>
        Agencies can’t add money or issue cards until KYB is approved. Approved this month: {counts.approved} ·
        rejected: {counts.rejected}.
      </p>
      <Panel
        title="Applications"
        description="Longest wait first. Over 48 hours is red."
        actions={
          <SegmentedControl
            variant="pills"
            label="Filter by status"
            options={filters}
            value={filter}
            onChange={setFilter}
          />
        }
      >
        <DataTable caption="KYB applications" columns={columns} rows={rows} emptyMessage="No applications waiting." />
      </Panel>
      {open && <Review key={open.id} item={open} onDecide={decide} onClose={() => setOpenId(null)} />}
    </div>
  );
}
