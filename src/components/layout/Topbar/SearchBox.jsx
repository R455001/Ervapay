"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import { IconChevronRight, IconSearch } from "@/components/icons";
import { search, searchIndex } from "@/lib/search";
import styles from "./Search.module.css";

/**
 * Global search. ⌘K / Ctrl+K, the search box (desktop) or the search icon
 * (phones) open a palette: type, move with ↑ ↓, Enter opens the result.
 * Combobox + listbox semantics so screen readers hear the active result.
 */
export default function SearchBox({ user }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className={styles.trigger}>
        <IconSearch size={18} aria-hidden />
        <span className={styles.triggerText}>
          Search<span aria-hidden>…</span>
        </span>
        <kbd className={styles.kbd} aria-hidden>
          ⌘K
        </kbd>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content className={styles.panel} aria-describedby={undefined}>
          <Dialog.Title className="bm_sr_only">Search</Dialog.Title>
          {open && <Palette user={user} onDone={() => setOpen(false)} />}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Palette({ user, onDone }) {
  const router = useRouter();
  const index = useMemo(() => searchIndex(user), [user]);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const results = search(index, query);
  const current = Math.min(active, Math.max(results.length - 1, 0));

  function go(item) {
    onDone();
    router.push(item.href);
  }

  function onKeyDown(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((current + 1) % Math.max(results.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((current - 1 + results.length) % Math.max(results.length, 1));
    } else if (e.key === "Enter" && results[current]) {
      e.preventDefault();
      go(results[current]);
    }
  }

  // Group headers in result order.
  const groups = [];
  results.forEach((item, i) => {
    const last = groups.at(-1);
    if (last?.name === item.group) last.items.push({ item, i });
    else groups.push({ name: item.group, items: [{ item, i }] });
  });

  return (
    <>
      <div className={styles.field}>
        <IconSearch size={18} aria-hidden className={styles.fieldIcon} />
        <input
          autoFocus
          className={styles.input}
          role="combobox"
          aria-label="Search"
          aria-expanded="true"
          aria-controls="search-results"
          aria-activedescendant={results[current] ? `sr-${results[current].id}` : undefined}
          aria-autocomplete="list"
          placeholder={placeholderFor(user)}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
        />
        <kbd className={styles.esc}>Esc</kbd>
      </div>
      <div id="search-results" role="listbox" aria-label="Results" className={styles.results}>
        {results.length ? (
          groups.map((g) => (
            <div key={g.name} role="group" aria-label={g.name} className={styles.group}>
              <div className={styles.groupName} aria-hidden>
                {g.name}
              </div>
              {g.items.map(({ item, i }) => (
                <div
                  key={item.id}
                  id={`sr-${item.id}`}
                  role="option"
                  aria-selected={i === current}
                  className={styles.option}
                  onMouseMove={() => setActive(i)}
                  onClick={() => go(item)}
                >
                  <span className={styles.optionText}>
                    <span className={styles.optionLabel}>{item.label}</span>
                    {item.sub && <span className={styles.optionSub}>{item.sub}</span>}
                  </span>
                  <IconChevronRight size={16} aria-hidden className={styles.optionGo} />
                </div>
              ))}
            </div>
          ))
        ) : (
          <p className={styles.empty} role="status">
            Nothing found for “{query}”.
          </p>
        )}
      </div>
      <p className={styles.hint} aria-hidden>
        <kbd>↑</kbd> <kbd>↓</kbd> to move · <kbd>Enter</kbd> to open
      </p>
    </>
  );
}

const placeholderFor = (user) =>
  user?.kind === "admin"
    ? "Search pages, agencies, clients, KYB…"
    : user?.kind === "client"
      ? "Search pages, campaigns, cards…"
      : "Search pages, clients, cards, transactions…";
