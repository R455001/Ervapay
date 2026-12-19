"use client";

import { IconChevronRight } from "@/components/icons";
import { cn } from "@/lib/utils/cn";

const PAGE_BUTTON =
  "grid h-8 min-w-8 place-items-center rounded-sm px-2 text-[13px] font-semibold text-muted transition-[color,background-color] duration-200 ease-[ease]";
const PAGE_HOVER = "hover:bg-[color-mix(in_oklab,var(--text)_6%,transparent)] hover:text-fg";

/** Page numbers with "…" gaps, e.g. 1 … 4 5 [6] 7 8 … 20 */
function pageList(page, totalPages, maxVisible = 5) {
  let start = Math.max(1, page - Math.floor(maxVisible / 2));
  let end = start + maxVisible - 1;
  if (end > totalPages) {
    end = totalPages;
    start = Math.max(1, end - maxVisible + 1);
  }
  const pages = [];
  if (start > 1) {
    pages.push(1);
    if (start > 2) pages.push("gap-start");
  }
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < totalPages) {
    if (end < totalPages - 1) pages.push("gap-end");
    pages.push(totalPages);
  }
  return pages;
}

export default function Pagination({ page, pageSize, total, pageSizeOptions, onPageChange, onPageSizeChange }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <nav
      className="mt-2 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t border-t-[color-mix(in_oklab,var(--text)_6%,transparent)] pt-4 text-[13px] text-muted"
      aria-label="Table pages"
    >
      <div className="flex items-center gap-5">
        <p className="bm_tabular">
          {from}–{to} of {total}
        </p>
        <label className="inline-flex items-center gap-2">
          <span>Rows</span>
          <select
            className="h-[30px] rounded-sm border border-line bg-[rgb(0_0_0/25%)] px-2 text-[13px]"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            {pageSizeOptions.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          className={cn(
            PAGE_BUTTON,
            "disabled:opacity-35 [&:hover:not(:disabled)]:bg-[color-mix(in_oklab,var(--text)_6%,transparent)] [&:hover:not(:disabled)]:text-fg",
          )}
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          aria-label="Previous page"
        >
          <IconChevronRight size={16} className="[transform:rotate(180deg)]" />
        </button>
        {pageList(page, totalPages).map((p) =>
          typeof p === "number" ? (
            <button
              key={p}
              type="button"
              className={cn(
                "bm_tabular",
                PAGE_BUTTON,
                p === page
                  ? "bg-brand-fill text-white shadow-[0_2px_8px_color-mix(in_oklab,var(--brand)_35%,transparent)]"
                  : PAGE_HOVER,
              )}
              aria-current={p === page ? "page" : undefined}
              aria-label={`Page ${p}`}
              onClick={() => onPageChange(p)}
            >
              {p}
            </button>
          ) : (
            <span key={p} className="min-w-5 text-center" aria-hidden>
              …
            </span>
          ),
        )}
        <button
          type="button"
          className={cn(
            PAGE_BUTTON,
            "disabled:opacity-35 [&:hover:not(:disabled)]:bg-[color-mix(in_oklab,var(--text)_6%,transparent)] [&:hover:not(:disabled)]:text-fg",
          )}
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          aria-label="Next page"
        >
          <IconChevronRight size={16} />
        </button>
      </div>
    </nav>
  );
}
