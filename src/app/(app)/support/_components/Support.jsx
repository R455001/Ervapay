"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import Badge from "@/components/ui/Badge/Badge";
import Button from "@/components/ui/Button/Button";
import Field from "@/components/ui/Field/Field";
import Select from "@/components/ui/Select/Select";
import TextInput from "@/components/ui/TextInput/TextInput";
import TextArea from "@/components/ui/TextArea/TextArea";
import CopyButton from "@/components/ui/CopyButton/CopyButton";
import Panel from "@/components/data/Panel/Panel";
import { IconChevronDown, IconSearch, IconSend } from "@/components/icons";
import styles from "./support.module.css";

const STATUS = {
  open: { tone: "info", label: "Open" },
  waiting_on_you: { tone: "warning", label: "Waiting on you" },
  solved: { tone: "success", label: "Solved" },
};

function Faq({ faq }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const items = faq.filter((f) => !q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q));
  return (
    <Panel title="Common questions">
      <div className={styles.stack}>
        <label className={styles.searchBox}>
          <IconSearch size={16} aria-hidden />
          <span className="bm_sr_only">Search help</span>
          <input
            type="search"
            className={styles.searchInput}
            placeholder="Search help"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        {items.length ? (
          <ul className={styles.faq}>
            {items.map((f) => (
              <li key={f.id}>
                <details className={styles.item}>
                  <summary className={styles.question}>
                    <span>{f.q}</span>
                    <IconChevronDown size={16} aria-hidden className={styles.chevron} />
                  </summary>
                  <div className={styles.answer}>
                    <p>{f.a}</p>
                    {f.href && (
                      <Link href={f.href} className={styles.link}>
                        Go there
                      </Link>
                    )}
                  </div>
                </details>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.muted}>Nothing matches “{query}”. Send us a message instead.</p>
        )}
      </div>
    </Panel>
  );
}

function ContactForm({ topics, onSent }) {
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [tried, setTried] = useState(false);
  const errors = {
    topic: !topic && "Pick a topic",
    subject: subject.trim().length < 4 && "Add a short subject",
    message: message.trim().length < 20 && "Tell us a bit more (at least 20 characters)",
  };
  const valid = !errors.topic && !errors.subject && !errors.message;

  return (
    <Panel title="Send us a message" description="A person on our team reads every message.">
      <form
        className={styles.form}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          if (!valid) return;
          onSent({ topic, subject: subject.trim() });
          setTopic("");
          setSubject("");
          setMessage("");
          setTried(false);
        }}
      >
        <Field label="Topic" error={tried ? errors.topic || undefined : undefined}>
          {(a11y) => (
            <Select
              {...a11y}
              block
              label="Topic"
              value={topic}
              onChange={setTopic}
              options={topics}
              placeholder="Choose a topic"
            />
          )}
        </Field>
        <Field label="Subject" error={tried ? errors.subject || undefined : undefined}>
          {(a11y) => (
            <TextInput
              placeholder="e.g. Card declined on Meta"
              {...a11y}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          )}
        </Field>
        <Field
          label="Message"
          hint="Never send full card numbers or passwords."
          error={tried ? errors.message || undefined : undefined}
        >
          {(a11y) => (
            <TextArea
              placeholder="Tell us what happened and what you expected. Add card or transaction details if it helps."
              {...a11y}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          )}
        </Field>
        <Button type="submit" icon={<IconSend size={16} />}>
          Send message
        </Button>
      </form>
    </Panel>
  );
}

/** Help & Support: answers first, then a message to the team and past requests. */
export default function Support({ faq, topics, initialTickets, email }) {
  const [tickets, setTickets] = useState(initialTickets);
  const topicLabel = (v) => topics.find((t) => t.value === v)?.label;

  return (
    <div className={styles.page}>
      <div className={styles.split}>
        <Faq faq={faq} />
        <div className={styles.column}>
          <ContactForm
            topics={topics}
            onSent={(t) => {
              const id = `T-${1043 + tickets.length}`;
              setTickets((list) => [{ id, ...t, status: "open", updated: "Today" }, ...list]);
              toast.success(`Message sent · ${id}`, { description: "We'll reply by email and here." });
            }}
          />
          <Panel title="Your requests">
            {tickets.length ? (
              <ul className={styles.tickets}>
                {tickets.map((t) => (
                  <li key={t.id} className={styles.ticket}>
                    <span className={styles.stackTight}>
                      <strong>{t.subject}</strong>
                      <span className={styles.muted}>
                        {t.id} · {topicLabel(t.topic)} · updated {t.updated}
                      </span>
                    </span>
                    <Badge tone={STATUS[t.status].tone} dot>
                      {STATUS[t.status].label}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.muted}>No requests yet.</p>
            )}
          </Panel>
          <Panel title="Email us">
            <span className={styles.emailRow}>
              <a href={`mailto:${email}`} className={styles.link}>
                {email}
              </a>
              <CopyButton value={email} label="support email" />
            </span>
          </Panel>
        </div>
      </div>
    </div>
  );
}
