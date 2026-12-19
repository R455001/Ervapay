"use client";

import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import Badge from "@/components/ui/Badge/Badge";
import Switch from "@/components/ui/Switch/Switch";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import EmptyState from "@/components/data/EmptyState/EmptyState";
import { IconCheck, IconDownload, IconInfo, IconMegaphone, IconSearch, IconUpload } from "@/components/icons";
import { checkCreative, ratioOf } from "@/lib/ads/specs";
import styles from "./creatives.module.css";

const MB = 1024 * 1024;
const LIMITS = { image: 30, video: 500 }; // MB
const RATIOS = ["1:1", "4:5", "9:16", "16:9"];

/** Where each creative is used, from the campaigns tree. */
function usageMap(campaigns) {
  const map = {};
  for (const c of campaigns)
    for (const g of c.children ?? [])
      for (const a of g.children ?? [])
        if (a.creative) (map[a.creative] ??= []).push({ ad: a.name, campaign: c.name, status: a.status });
  return map;
}

/** Reads an image's size in the browser (videos: assumed 1080×1920 until processed — BE-5). */
const imageSize = (file) =>
  new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ w: img.naturalWidth, h: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => resolve({ w: 0, h: 0 });
    img.src = url;
  });

function Spec({ creative, view }) {
  const r = checkCreative(creative, view);
  return (
    <span
      className={styles.spec}
      data-ok={(r.ok && !r.warning) || undefined}
      data-warn={(r.ok && r.warning) || undefined}
    >
      {r.ok ? <IconCheck size={12} aria-hidden /> : <IconInfo size={12} aria-hidden />}
      {view === "feed" ? "Feed" : "Stories"}
      <span className="bm_sr_only">{r.ok ? (r.warning ? `: ${r.warning}` : ": fits") : `: ${r.warning}`}</span>
    </span>
  );
}

export default function CreativeLibrary({ initialCreatives, campaigns, storage }) {
  const [creatives, setCreatives] = useState(initialCreatives);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [ratio, setRatio] = useState("all");
  const [usedOnly, setUsedOnly] = useState(false);
  const [selectedId, setSelectedId] = useState(initialCreatives[0]?.id ?? null);
  const [upload, setUpload] = useState(null); // { name, progress }
  const input = useRef(null);
  const usage = useMemo(() => usageMap(campaigns), [campaigns]);

  const shown = creatives.filter((c) => {
    if (type !== "all" && c.type !== type) return false;
    if (ratio !== "all" && ratioOf(c.w, c.h) !== ratio) return false;
    if (usedOnly && !usage[c.id]) return false;
    return !query || c.name.toLowerCase().includes(query.trim().toLowerCase());
  });
  const selected = creatives.find((c) => c.id === selectedId);
  const usedGb = storage.usedGb + creatives.filter((c) => c.isNew).reduce((s, c) => s + c.sizeMb / 1024, 0);

  async function pick(file) {
    if (!file) return;
    const kind = file.type.startsWith("video/") ? "video" : file.type.startsWith("image/") ? "image" : null;
    if (!kind) return toast.error("Upload an image (JPG, PNG) or a video (MP4, MOV)");
    if (file.size > LIMITS[kind] * MB)
      return toast.error(`${kind === "image" ? "Images" : "Videos"} can be up to ${LIMITS[kind]} MB`);
    const size = kind === "image" ? await imageSize(file) : { w: 1080, h: 1920 };
    setUpload({ name: file.name, progress: 0 });
    let p = 0;
    const timer = setInterval(() => {
      p += 25;
      if (p < 100) return setUpload({ name: file.name, progress: p });
      clearInterval(timer);
      setUpload(null);
      const c = {
        id: `up-${Date.now()}`,
        name: file.name.replace(/\.[^.]+$/, ""),
        type: kind,
        ...size,
        sizeMb: Math.round((file.size / MB) * 10) / 10,
        duration: kind === "video" ? 15 : undefined,
        tone: 2,
        uploaded: "Today",
        isNew: true,
      };
      setCreatives((list) => [c, ...list]);
      setSelectedId(c.id);
      toast.success("Uploaded", { description: c.name });
    }, 150); // BE-5: upload to S3, then the platforms fetch it when an ad uses it
  }

  const uploadButton = (
    <>
      <Button icon={<IconUpload size={16} />} onClick={() => input.current.click()}>
        Upload
      </Button>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,video/mp4,video/quicktime"
        className="bm_sr_only"
        tabIndex={-1}
        aria-label="Upload a creative"
        onChange={(e) => {
          pick(e.target.files[0]);
          e.target.value = "";
        }}
      />
    </>
  );

  if (!creatives.length)
    return (
      <EmptyState
        icon={IconMegaphone}
        title="No creatives yet"
        description="Upload images and videos once and use them in ads on every platform. We check each one against the platform sizes."
      >
        {uploadButton}
      </EmptyState>
    );

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <div className={styles.storage}>
          <span className="bm_tabular">
            <strong>{usedGb.toFixed(1)} GB</strong> of {storage.totalGb} GB used
          </span>
          <span
            className={styles.track}
            role="meter"
            aria-label="Storage used"
            aria-valuenow={Math.round((usedGb / storage.totalGb) * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span style={{ width: `${(usedGb / storage.totalGb) * 100}%` }} />
          </span>
        </div>
        {uploadButton}
      </div>

      <section className={`bm_glass ${styles.toolbar}`} aria-label="Filters">
        <label className={styles.search}>
          <IconSearch size={18} className={styles.searchIcon} />
          <span className="bm_sr_only">Search creatives</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name…"
            className={styles.searchInput}
          />
        </label>
        <SegmentedControl
          label="Type"
          value={type}
          onChange={(v) => v && setType(v)}
          options={[
            { value: "all", label: "All" },
            { value: "image", label: "Images" },
            { value: "video", label: "Videos" },
          ]}
        />
        <SegmentedControl
          label="Ratio"
          value={ratio}
          onChange={(v) => v && setRatio(v)}
          options={[{ value: "all", label: "All ratios" }, ...RATIOS.map((r) => ({ value: r, label: r }))]}
        />
        <span className={styles.toggle}>
          <Switch id="used-only" checked={usedOnly} onChange={setUsedOnly} />
          <label htmlFor="used-only">Used in ads</label>
        </span>
      </section>

      <div className={styles.layout}>
        <ul className={styles.grid} aria-label="Creatives">
          {upload && (
            <li className={`bm_glass ${styles.card} ${styles.uploading}`} aria-live="polite">
              <IconUpload size={20} aria-hidden />
              <strong className="bm_truncate">{upload.name}</strong>
              <span className={styles.muted}>Uploading · {upload.progress}%</span>
              <span
                className={styles.track}
                role="progressbar"
                aria-label="Upload progress"
                aria-valuenow={upload.progress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <span style={{ width: `${upload.progress}%` }} />
              </span>
            </li>
          )}
          {shown.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className={`bm_glass ${styles.card}`}
                aria-pressed={c.id === selectedId}
                onClick={() => setSelectedId(c.id)}
              >
                <span className={styles.thumb} data-tone={c.tone} style={{ aspectRatio: "4 / 3" }}>
                  <span className={styles.badge}>{c.type === "video" ? `▶ ${c.duration}s` : "Image"}</span>
                  <span className={styles.usedTag} data-used={usage[c.id] ? "" : undefined}>
                    {usage[c.id] ? `In ${usage[c.id].length} ${usage[c.id].length === 1 ? "ad" : "ads"}` : "Not used"}
                  </span>
                </span>
                <strong className={`bm_truncate ${styles.name}`}>{c.name}</strong>
                <span className={`bm_tabular ${styles.muted}`}>
                  {ratioOf(c.w, c.h)} · {c.w}×{c.h} · {c.sizeMb} MB
                </span>
                <span className={styles.specs}>
                  <Spec creative={c} view="feed" />
                  <Spec creative={c} view="stories" />
                </span>
              </button>
            </li>
          ))}
          {!shown.length && <li className={styles.none}>No creatives match these filters.</li>}
        </ul>

        {selected && (
          <aside className={`bm_glass ${styles.panel}`} aria-labelledby="creative-title">
            <span
              className={styles.thumb}
              data-tone={selected.tone}
              style={{ aspectRatio: `${selected.w} / ${selected.h}` }}
            >
              <span className={styles.badge}>
                {selected.type === "video" ? `▶ ${selected.duration}s` : ratioOf(selected.w, selected.h)}
              </span>
            </span>
            <h2 id="creative-title" className={styles.panelTitle}>
              {selected.name}
            </h2>
            <dl className={styles.facts}>
              <div>
                <dt>Type</dt>
                <dd>{selected.type === "video" ? `Video · ${selected.duration} s` : "Image"}</dd>
              </div>
              <div>
                <dt>Size</dt>
                <dd className="bm_tabular">
                  {selected.w}×{selected.h} · {ratioOf(selected.w, selected.h)}
                </dd>
              </div>
              <div>
                <dt>File</dt>
                <dd className="bm_tabular">{selected.sizeMb} MB</dd>
              </div>
              <div>
                <dt>Uploaded</dt>
                <dd>{selected.uploaded}</dd>
              </div>
            </dl>

            <h3 className={styles.label}>Fits</h3>
            <ul className={styles.fits}>
              {["feed", "stories"].map((v) => {
                const r = checkCreative(selected, v);
                return (
                  <li key={v} data-ok={r.ok || undefined}>
                    {r.ok ? <IconCheck size={14} aria-hidden /> : <IconInfo size={14} aria-hidden />}
                    <span>
                      <strong>{v === "feed" ? "Feeds (1:1, 4:5)" : "Stories and Reels (9:16)"}</strong>
                      <span className={styles.muted}>{r.ok ? (r.warning ?? "Fits on every platform") : r.warning}</span>
                    </span>
                  </li>
                );
              })}
            </ul>

            <h3 className={styles.label}>Used in</h3>
            {usage[selected.id] ? (
              <ul className={styles.uses}>
                {usage[selected.id].map((u) => (
                  <li key={`${u.campaign}-${u.ad}`}>
                    <span className={styles.stack}>
                      <strong className="bm_truncate">{u.ad}</strong>
                      <span className={styles.muted}>{u.campaign}</span>
                    </span>
                    <Badge tone={u.status === "active" ? "success" : u.status === "rejected" ? "danger" : "neutral"}>
                      {u.status === "in_review" ? "In review" : u.status[0].toUpperCase() + u.status.slice(1)}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.muted}>Not in any ad yet.</p>
            )}

            <div className={styles.panelActions}>
              <Button
                size="sm"
                variant="secondary"
                icon={<IconDownload size={14} />}
                onClick={() => toast.success("Download started")}
              >
                Download
              </Button>
              <Button
                size="sm"
                variant="danger"
                disabled={Boolean(usage[selected.id])}
                onClick={() => {
                  setCreatives((list) => list.filter((c) => c.id !== selected.id));
                  setSelectedId(null);
                  toast.success("Creative deleted");
                }}
              >
                Delete
              </Button>
            </div>
            {usage[selected.id] && <p className={styles.muted}>Remove it from its ads before deleting.</p>}
          </aside>
        )}
      </div>
    </div>
  );
}
