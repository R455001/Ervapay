"use client";

import { useId, useRef, useState } from "react";
import Button from "@/components/ui/Button/Button";
import { IconUpload } from "@/components/icons";
import styles from "./branding.module.css";

const ACCEPT = ["image/svg+xml", "image/png", "image/jpeg", "image/webp"];
const MAX_KB = 512;

/**
 * One logo slot: preview on its background, upload / replace / remove.
 * The image is kept as a data URL (demo). BE-1: uploaded to S3 instead.
 */
export default function LogoField({ title, description, background, value, onChange, optional }) {
  const id = useId();
  const input = useRef(null);
  const [error, setError] = useState("");

  function pick(file) {
    if (!file) return;
    if (!ACCEPT.includes(file.type)) return setError("Use an SVG, PNG, JPG or WebP image.");
    if (file.size > MAX_KB * 1024) return setError(`Keep the logo under ${MAX_KB} KB.`);
    const reader = new FileReader();
    reader.onload = () => {
      setError("");
      onChange(reader.result);
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className={styles.logoField}>
      <div className={styles.logoHead}>
        <span id={`${id}-title`} className={styles.logoTitle}>
          {title}
        </span>
        <span className={styles.logoTag}>{value ? "Uploaded" : optional ? "Optional" : "Default"}</span>
      </div>
      <div className={styles.logoPreview} data-bg={background}>
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt={`${title} preview`} />
        ) : background === "dark" ? (
          <span className={styles.defaultLogo}>
            <span aria-hidden>BM</span> BizzMoney
          </span>
        ) : (
          <span className={styles.logoEmpty}>No logo yet</span>
        )}
      </div>
      <p className={styles.logoText}>{description}</p>
      {error && (
        <p className={styles.logoError} role="alert">
          {error}
        </p>
      )}
      <div className={styles.logoActions}>
        <Button size="sm" variant="secondary" icon={<IconUpload size={14} />} onClick={() => input.current.click()}>
          {value ? "Replace" : "Upload"}
        </Button>
        {value && (
          <Button size="sm" variant="ghost" className={styles.removeButton} onClick={() => onChange(null)}>
            Remove
          </Button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept={ACCEPT.join(",")}
        className="bm_sr_only"
        tabIndex={-1}
        aria-labelledby={`${id}-title`}
        onChange={(e) => {
          pick(e.target.files[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
