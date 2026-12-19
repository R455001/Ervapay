"use client";

import { Fragment, useLayoutEffect, useMemo, useRef, useState } from "react";
import { IconChevronDown, IconPlus } from "@/components/icons";
import Pagination from "./Pagination";
import { cn } from "@/lib/utils/cn";

/**
 * DataTable — BizzMoney's table, after the user's Data-Table pattern
 * (responsive columns that fold into an expandable row, column `render`,
 * pagination with rows-per-page, skeleton), rebuilt for this app.
 *
 * Columns:
 *   { key, header, render?(row), align?: "left"|"right",
 *     sortable?, sortValue?(row),
 *     fold?: false — when hidden, leave it out of the expanded row
 *                    (e.g. its value is already shown inside another cell) }
 *
 * Columns fold by themselves — nothing to rank. The order of the columns
 * is their importance (1, 2, 3 …). Never a horizontal scroll: in the browser
 * (before paint and on every resize) the table checks its one-line width
 * against its box and, while it is too wide, folds the last visible column
 * (right to left). The first column always shows.
 * Folded columns appear in an expandable row behind a "+" button. Sets
 * data-auto-fold / data-folding on the wrapper. If even the first column
 * alone is too wide (very small phones), data-tight lets long text wrap at
 * spaces (nothing is cut off). Up to the last 10 columns fold.
 *
 * foldHidden={false}: hidden columns are just hidden (no "+") — for short
 * preview tables that link to a full list.
 *
 * details(row) → [{ label, value }]: extra facts shown in the expanded row
 * after any folded columns (e.g. transaction ID, memo). With `details` the
 * "+" is always shown, at every width.
 *
 * Data:
 *   client mode (default): pass all `rows`; sorting and paging happen here.
 *   server mode: pass `total` + `onPageChange` (and `onSortChange`); `rows`
 *   is the current page only, and `page` / `pageSize` / `sort` are controlled.
 */
/* Shared cell styles live once on the wrapper / table (not on every cell),
   with the same specificity as the old stylesheet: `.table th`, then
   `.table [data-toggle]` / `[data-empty]` over it, then the first data column
   and the last column with no outside padding. */
const WRAP = [
  "group/dt @container/datatable min-w-0",
  // Too wide even with only the first column (very small phones): long text wraps at spaces.
  // (String.raw keeps the \_ so Tailwind reads it as an underscore, not a space.)
  String.raw`data-tight:[&_td_.bm\_truncate]:whitespace-normal`,
  // While the fit check measures, a cell counts as at most 320px wide: names stay on
  // one line, but a long description may still wrap instead of folding columns.
  "data-measuring:[&_td>*]:max-w-[320px]",
].join(" ");
const TABLE = [
  "w-full border-collapse text-left text-14",
  "[&_th]:border-b [&_th]:border-b-[color-mix(in_oklab,var(--text)_6%,transparent)] [&_th]:px-[10px] [&_th]:py-3 [&_th]:text-12 [&_th]:font-semibold [&_th]:tracking-[0.06em] [&_th]:whitespace-nowrap [&_th]:text-muted [&_th]:uppercase",
  "[&_td]:px-[10px] [&_td]:py-3 [&_td]:align-middle",
  "[&_:is(th,td):nth-child(2)]:pl-0 [&_:is(th,td):last-child]:pr-0",
  "[&_[data-toggle]]:w-10 [&_[data-toggle]]:pr-3 [&_[data-toggle]]:pl-0",
  "[&_[data-empty]]:py-10 [&_[data-empty]]:pl-4 [&_[data-empty]]:text-center [&_[data-empty]]:text-muted",
  "[&_[data-detail]>td]:px-0 [&_[data-detail]>td]:pt-0",
  // Rows after the first draw a line above themselves.
  "[&_[data-row]]:transition-[background-color] [&_[data-row]]:duration-200 [&_[data-row]]:ease-[ease] [&_[data-row]:hover]:bg-[color-mix(in_oklab,var(--text)_2%,transparent)]",
  "[&_[data-row]:not(:first-child)]:border-t [&_[data-row]:not(:first-child)]:border-t-[color-mix(in_oklab,var(--text)_4%,transparent)]",
].join(" ");
// Expanded row: one full-width list, label left, value right.
const DETAIL_LIST = [
  "grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-md border border-[color-mix(in_oklab,var(--text)_5%,transparent)] bg-[color-mix(in_oklab,var(--text)_3%,transparent)] px-4",
  "[&>div]:-mt-px [&>div]:min-w-0 [&>div]:items-center [&>div]:justify-between [&>div]:gap-3 [&>div]:border-t [&>div]:border-t-[color-mix(in_oklab,var(--text)_5%,transparent)] [&>div]:py-[10px]",
  "[&>div>dt]:shrink-0 [&>div>dt]:text-12 [&>div>dt]:font-semibold [&>div>dt]:tracking-[0.06em] [&>div>dt]:text-muted [&>div>dt]:uppercase",
  "[&>div>dd]:min-w-0 [&>div>dd]:text-right",
].join(" ");

/* Folding: each middle column gets a fold order k (1 folds first). The
   wrapper's data-auto-fold lists the folded orders, e.g. "1 2 3"; a folded
   column hides and its item in the expanded row shows. */
const AUTO_HIDE = {
  1: "group-data-[auto-fold~='1']/dt:hidden",
  2: "group-data-[auto-fold~='2']/dt:hidden",
  3: "group-data-[auto-fold~='3']/dt:hidden",
  4: "group-data-[auto-fold~='4']/dt:hidden",
  5: "group-data-[auto-fold~='5']/dt:hidden",
  6: "group-data-[auto-fold~='6']/dt:hidden",
  7: "group-data-[auto-fold~='7']/dt:hidden",
  8: "group-data-[auto-fold~='8']/dt:hidden",
  9: "group-data-[auto-fold~='9']/dt:hidden",
  10: "group-data-[auto-fold~='10']/dt:hidden",
};
const AUTO_SHOW = {
  1: "hidden group-data-[auto-fold~='1']/dt:flex",
  2: "hidden group-data-[auto-fold~='2']/dt:flex",
  3: "hidden group-data-[auto-fold~='3']/dt:flex",
  4: "hidden group-data-[auto-fold~='4']/dt:flex",
  5: "hidden group-data-[auto-fold~='5']/dt:flex",
  6: "hidden group-data-[auto-fold~='6']/dt:flex",
  7: "hidden group-data-[auto-fold~='7']/dt:flex",
  8: "hidden group-data-[auto-fold~='8']/dt:flex",
  9: "hidden group-data-[auto-fold~='9']/dt:flex",
  10: "hidden group-data-[auto-fold~='10']/dt:flex",
};
const AUTO_MAX = 10;

/** Fold order per column index (0 = never folds): the order of the columns is
    their importance, so the last column folds first; the first never folds. */
function foldOrders(columns) {
  return columns.map((c, i) => {
    const order = columns.length - i; // last column = 1
    return i === 0 || order > AUTO_MAX ? 0 : order;
  });
}

export default function DataTable({
  caption,
  columns,
  rows,
  getRowId = (row) => row.id,
  loading = false,
  loadingRows = 5,
  emptyMessage = "Nothing to show yet.",
  foldHidden = true,
  details,
  pagination = false,
  pageSizeOptions = [10, 20, 50],
  // server mode
  total,
  page: pageProp,
  pageSize: pageSizeProp,
  onPageChange,
  onPageSizeChange,
  sort: sortProp,
  onSortChange,
}) {
  const serverMode = typeof onPageChange === "function";
  const [pageState, setPageState] = useState(1);
  const [pageSizeState, setPageSizeState] = useState(pageSizeOptions[0]);
  const [sortState, setSortState] = useState(null); // { key, dir: "asc"|"desc" }
  const [expanded, setExpanded] = useState(() => new Set());
  const wrapRef = useRef(null);
  const tableRef = useRef(null);

  const page = pageProp ?? pageState;
  const pageSize = pageSizeProp ?? pageSizeState;
  const sort = sortProp ?? sortState;

  const orders = useMemo(() => foldOrders(columns), [columns]);
  const autoCount = Math.max(0, ...orders);
  // Folded columns in the expanded row, in table order.
  const foldable = foldHidden ? columns.filter((c, i) => orders[i] > 0 && c.fold !== false) : [];

  const sortedRows = useMemo(() => {
    if (serverMode || !sort) return rows;
    const column = columns.find((c) => c.key === sort.key);
    if (!column) return rows;
    const value = column.sortValue ?? ((row) => row[column.key]);
    const factor = sort.dir === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const va = value(a);
      const vb = value(b);
      if (va === vb) return 0;
      return (va > vb ? 1 : -1) * factor;
    });
  }, [rows, sort, columns, serverMode]);

  const totalItems = serverMode ? (total ?? 0) : sortedRows.length;
  const visibleRows = pagination && !serverMode ? sortedRows.slice((page - 1) * pageSize, page * pageSize) : sortedRows;

  function changePage(next) {
    setExpanded(new Set());
    if (serverMode) onPageChange(next);
    else setPageState(next);
  }

  function changePageSize(next) {
    setExpanded(new Set());
    if (onPageSizeChange) onPageSizeChange(next);
    else setPageSizeState(next);
    changePage(1);
  }

  function toggleSort(key) {
    const next = sort?.key === key ? (sort.dir === "desc" ? { key, dir: "asc" } : null) : { key, dir: "desc" };
    if (onSortChange) onSortChange(next);
    else setSortState(next);
    changePage(1);
  }

  function toggleRow(id) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // Fit check — see the comment at the top. Runs before paint and on resize.
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const table = tableRef.current;
    if (!wrap || !table) return;

    function fit() {
      const tooWide = () => table.offsetWidth > wrap.clientWidth + 1;
      const markFolding = () => {
        const hidden = [...table.querySelectorAll("th[data-col]")].filter(
          (th) => getComputedStyle(th).display === "none",
        );
        // data-folded: keys of the folded columns, for cells that react to it
        // (e.g. a status shown under the amount once the Status column folds).
        wrap.dataset.folded = hidden.map((th) => th.dataset.col).join(" ");
        if (hidden.some((th) => th.hasAttribute("data-foldable"))) wrap.dataset.folding = "";
        else delete wrap.dataset.folding;
      };
      delete wrap.dataset.tight;
      delete wrap.dataset.autoFold;
      markFolding();
      // Measure at max-content (every cell on one line): otherwise the browser
      // squeezes the table by wrapping names, and nothing would ever fold.
      table.style.width = "max-content";
      wrap.dataset.measuring = "";
      let folded = 0;
      while (folded < autoCount && tooWide()) {
        folded += 1;
        wrap.dataset.autoFold = Array.from({ length: folded }, (_, i) => i + 1).join(" ");
        markFolding();
      }
      table.style.width = "";
      delete wrap.dataset.measuring;
      // Still too wide with only the first column: let long text wrap at spaces.
      if (tooWide()) wrap.dataset.tight = "";
    }

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [columns, visibleRows.length, loading, autoCount, page, sort]);

  const cellValue = (column, row) => (column.render ? column.render(row) : row[column.key]);
  const colSpan = columns.length + 1;
  const hideClass = (index) => AUTO_HIDE[orders[index]];
  const showClass = (column) => AUTO_SHOW[orders[columns.indexOf(column)]];
  // The "+" column and open detail rows show while a column is folded (or always, with `details`).
  const toggleCell = cn("hidden group-data-folding/dt:table-cell", details && "table-cell");
  const rowShows = (open) => open && ["group-data-folding/dt:table-row", details && "table-row"];

  return (
    <div ref={wrapRef} className={WRAP}>
      <div className="overflow-x-clip">
        <table ref={tableRef} className={TABLE} aria-busy={loading || undefined}>
          {caption && <caption className="bm_sr_only">{caption}</caption>}
          <thead>
            <tr>
              <th data-toggle className={toggleCell} aria-hidden />
              {columns.map((column, index) => {
                const active = sort?.key === column.key;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    data-col={column.key}
                    data-foldable={foldable.includes(column) || undefined}
                    className={cn(hideClass(index), column.align === "right" && "text-right")}
                    aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}
                  >
                    {column.sortable ? (
                      <button
                        type="button"
                        className="group/sort inline-flex items-center gap-1 [letter-spacing:inherit] [color:inherit] [text-transform:inherit] [font:inherit] hover:text-fg"
                        onClick={() => toggleSort(column.key)}
                      >
                        {column.header}
                        <IconChevronDown
                          size={14}
                          className={cn(
                            "opacity-0 transition-[opacity,transform] duration-200 ease-[ease] group-hover/sort:opacity-100",
                            active && "opacity-100",
                            active && sort.dir === "asc" && "[transform:rotate(180deg)]",
                          )}
                          data-active={active || undefined}
                          data-dir={active ? sort.dir : undefined}
                        />
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {loading &&
              Array.from({ length: loadingRows }, (_, i) => (
                <tr key={`skeleton-${i}`} data-row>
                  <td data-toggle className={toggleCell} />
                  {columns.map((column, index) => (
                    <td key={column.key} className={hideClass(index)}>
                      <span className="block h-[14px] animate-shimmer rounded-[6px] [background:linear-gradient(90deg,transparent_0%,color-mix(in_oklab,var(--text)_8%,transparent)_50%,transparent_100%)_0_0/200%_100%,color-mix(in_oklab,var(--text)_6%,transparent)]" />
                    </td>
                  ))}
                </tr>
              ))}

            {!loading && visibleRows.length === 0 && (
              <tr>
                <td colSpan={colSpan} data-empty>
                  {emptyMessage}
                </td>
              </tr>
            )}

            {!loading &&
              visibleRows.map((row) => {
                const id = getRowId(row);
                const open = expanded.has(id);
                const detailId = `row-detail-${id}`;
                return (
                  <Fragment key={id}>
                    <tr data-row data-open={open || undefined}>
                      <td data-toggle className={toggleCell}>
                        <button
                          type="button"
                          className="grid size-6 place-items-center rounded-[50%] bg-[color-mix(in_oklab,var(--brand)_15%,transparent)] text-brand-ink transition-[transform,background-color] duration-200 ease-[ease] hover:bg-[color-mix(in_oklab,var(--brand)_28%,transparent)] aria-expanded:[transform:rotate(45deg)]"
                          aria-expanded={open}
                          aria-controls={detailId}
                          aria-label={open ? "Hide details" : "Show details"}
                          onClick={() => toggleRow(id)}
                        >
                          <IconPlus size={14} strokeWidth={2.4} />
                        </button>
                      </td>
                      {columns.map((column, index) => (
                        <td key={column.key} className={cn(hideClass(index), column.align === "right" && "text-right")}>
                          {cellValue(column, row)}
                        </td>
                      ))}
                    </tr>
                    {(foldable.length > 0 || details) && (
                      <tr
                        id={detailId}
                        data-detail
                        className={cn("hidden", rowShows(open))}
                        data-open={open || undefined}
                      >
                        <td colSpan={colSpan}>
                          <dl className={DETAIL_LIST}>
                            {foldable.map((column) => (
                              <div key={column.key} className={showClass(column)}>
                                <dt>{column.header}</dt>
                                <dd>{cellValue(column, row)}</dd>
                              </div>
                            ))}
                            {details?.(row).map((item) => (
                              <div key={item.label} className="flex">
                                <dt>{item.label}</dt>
                                <dd>{item.value}</dd>
                              </div>
                            ))}
                          </dl>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
          </tbody>
        </table>
      </div>

      {pagination && !loading && totalItems > 0 && (
        <Pagination
          page={page}
          pageSize={pageSize}
          total={totalItems}
          pageSizeOptions={pageSizeOptions}
          onPageChange={changePage}
          onPageSizeChange={changePageSize}
        />
      )}
    </div>
  );
}
