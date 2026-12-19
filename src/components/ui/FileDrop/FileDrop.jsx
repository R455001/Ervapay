"use client";

import { useEffect, useId, useRef, useState } from "react";
import { IconClose, IconDocument, IconInfo, IconUpload } from "@/components/icons";
import { cn } from "@/lib/utils/cn";

const MB = 1024 * 1024;

const PILL = "shrink-0 px-2 py-[2px] text-12 font-semibold rounded-full";
const FILE = "flex items-center gap-3 p-3 bg-[rgb(0_0_0/20%)] border border-line rounded-md";
const FILE_BAD =
  "text-[color-mix(in_oklab,var(--danger)_70%,#fff)] bg-[color-mix(in_oklab,var(--danger)_8%,transparent)] border-[color-mix(in_oklab,var(--danger)_35%,transparent)]";
const FILE_ICON =
  "grid size-9 shrink-0 place-items-center rounded-[10px] text-brand-ink bg-[color-mix(in_oklab,var(--brand)_16%,transparent)]";
const FILE_ICON_BAD = "text-inherit bg-[color-mix(in_oklab,var(--danger)_16%,transparent)]";
const FILE_TEXT = "flex min-w-0 flex-1 flex-col gap-1 text-[13px]";
const formatSize = (b) => (b >= MB ? `${(b / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/**
 * One required document (B5): drag-and-drop or browse, type + size checks,
 * upload progress, uploaded and rejected states.
 *   value: { name, size } | null — what is stored; the file itself is not.
 * BE-2: `upload` sends the file to S3 with a presigned URL; here it simulates.
 */
export default function FileDrop({
  title,
  description,
  value,
  onChange,
  accept = [".pdf", ".jpg", ".jpeg", ".png"],
  maxMb = 10,
  invalid,
}) {
  const id = useId();
  const input = useRef(null);
  const [over, setOver] = useState(false);
  const [progress, setProgress] = useState(null); // 0–100 while uploading
  const [error, setError] = useState(null); // { name, size, message }
  const timer = useRef(null);

  useEffect(() => () => clearInterval(timer.current), []);

  function pick(file) {
    if (!file) return;
    const ext = `.${file.name.split(".").pop().toLowerCase()}`;
    if (!accept.includes(ext)) {
      setError({ name: file.name, size: file.size, message: "Upload a PDF, JPG or PNG file." });
      return;
    }
    if (file.size > maxMb * MB) {
      setError({
        name: file.name,
        size: file.size,
        message: `File is larger than ${maxMb} MB. Compress it or upload a smaller file.`,
      });
      return;
    }
    setError(null);
    setProgress(0);
    clearInterval(timer.current);
    // Progress is counted here, not inside a setState updater: updaters run
    // during render, and onChange updates the parent form.
    let done = 0;
    timer.current = setInterval(() => {
      done = Math.min(100, done + 20);
      if (done < 100) {
        setProgress(done);
        return;
      }
      clearInterval(timer.current);
      setProgress(null);
      onChange({ name: file.name, size: file.size });
    }, 120);
  }

  const status = progress !== null ? "uploading" : error ? "failed" : value ? "uploaded" : "empty";

  return (
    <section
      className="flex flex-col gap-4 rounded-lg border border-line bg-[color-mix(in_oklab,var(--text)_2.5%,transparent)] p-5 data-invalid:border-[color-mix(in_oklab,var(--danger)_45%,transparent)] data-[status=failed]:border-[color-mix(in_oklab,var(--danger)_45%,transparent)]"
      data-status={status}
      data-invalid={invalid && status === "empty" ? "" : undefined}
      aria-labelledby={`${id}-title`}
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <h3 id={`${id}-title`} className="text-[15px] font-bold">
            {title}
          </h3>
          <p className="mt-[2px] text-12 text-muted">{description}</p>
        </div>
        {status === "uploaded" && (
          <span className={cn(PILL, "bg-[color-mix(in_oklab,var(--success)_15%,transparent)] text-success")}>
            Uploaded
          </span>
        )}
        {status === "failed" && (
          <span
            className={cn(
              PILL,
              "bg-[color-mix(in_oklab,var(--danger)_18%,transparent)] text-[color-mix(in_oklab,var(--danger)_70%,#fff)]",
            )}
          >
            Upload failed
          </span>
        )}
      </header>

      {status === "uploaded" && (
        <div className={FILE}>
          <span className={FILE_ICON} aria-hidden>
            <IconDocument size={18} />
          </span>
          <span className={FILE_TEXT}>
            <span className="bm_truncate">{value.name}</span>
            <span className="bm_tabular bm_text_muted">{formatSize(value.size)}</span>
          </span>
          <button
            type="button"
            className="grid size-8 shrink-0 place-items-center rounded-sm text-muted hover:bg-[color-mix(in_oklab,var(--text)_8%,transparent)] hover:text-fg"
            onClick={() => onChange(null)}
            aria-label={`Remove ${value.name}`}
          >
            <IconClose size={16} />
          </button>
        </div>
      )}

      {status === "uploading" && (
        <div className={FILE} aria-live="polite">
          <span className={FILE_ICON} aria-hidden>
            <IconUpload size={18} />
          </span>
          <span className={FILE_TEXT}>
            <span>Uploading…</span>
            <span
              className="h-[5px] overflow-hidden rounded-full bg-chart-track"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Upload progress"
            >
              <span
                className="block h-full bg-[linear-gradient(90deg,var(--brand),var(--info))] transition-[width] duration-[0.12s] ease-linear"
                style={{ width: `${progress}%` }}
              />
            </span>
          </span>
        </div>
      )}

      {status === "failed" && (
        <div className={cn(FILE, FILE_BAD)} role="alert">
          <span className={cn(FILE_ICON, FILE_ICON_BAD)} aria-hidden>
            <IconInfo size={18} />
          </span>
          <span className={FILE_TEXT}>
            <span className="bm_truncate">
              {error.name} <span className="bm_tabular">({formatSize(error.size)})</span>
            </span>
            <span>{error.message}</span>
          </span>
        </div>
      )}

      {status !== "uploaded" && status !== "uploading" && (
        <label
          htmlFor={id}
          className="flex cursor-pointer flex-col items-center gap-1 rounded-md border-[1.5px] border-dashed border-line-strong px-4 py-6 text-center text-12 transition-[border-color,background-color] duration-200 ease-[ease] focus-within:border-brand focus-within:shadow-[0_0_0_3px_color-mix(in_oklab,var(--brand)_25%,transparent)] hover:border-brand hover:bg-[color-mix(in_oklab,var(--brand)_6%,transparent)] data-over:border-brand data-over:bg-[color-mix(in_oklab,var(--brand)_6%,transparent)]"
          data-over={over || undefined}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            pick(e.dataTransfer.files[0]);
          }}
        >
          <span
            className="mb-1 grid size-9 place-items-center rounded-[50%] border border-line-strong text-muted"
            aria-hidden
          >
            <IconUpload size={18} />
          </span>
          <span className="text-14 font-semibold">
            Drop a file or <span className="text-brand-ink">browse</span>
          </span>
          <span className="bm_text_muted">PDF, JPG or PNG up to {maxMb} MB</span>
          <input
            ref={input}
            id={id}
            type="file"
            accept={accept.join(",")}
            className="bm_sr_only"
            onChange={(e) => {
              pick(e.target.files[0]);
              e.target.value = "";
            }}
          />
        </label>
      )}
    </section>
  );
}
