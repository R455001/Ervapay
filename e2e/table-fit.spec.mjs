import { test, expect } from "./fixtures.mjs";

/**
 * The user's table rules, checked at every 20px from 320 to 1920:
 * never a horizontal scroll, Status shown exactly once per row (or its expanded row), the "+" never
 * touches the next cell, the expanded row is full width and one column.
 */
// Wait until layout, ResizeObserver (DataTable fit check) and React have settled.
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function measure(page) {
  return page.evaluate(() => {
    const table = [...document.querySelectorAll("main table")].find((t) => t.offsetParent && !t.closest(".bm_sr_only"));
    const wrap = table.parentElement.parentElement;
    const row = table.querySelector("tbody tr");
    const toggle = row.querySelector("button[aria-expanded]");
    const toggleVisible = Boolean(toggle?.offsetParent);
    if (toggleVisible && toggle.getAttribute("aria-expanded") === "false") toggle.click();
    let gap = null;
    if (toggleVisible) {
      // first data cell that is actually shown (hidden columns stay in the DOM)
      const cell = [...row.children].slice(1).find((c) => getComputedStyle(c).display !== "none");
      const next = cell.querySelector("span, div") ?? cell;
      // The open "+" is rotated 45° (×), which inflates its bounding box; use
      // its real (untransformed) width around the same centre.
      const r = toggle.getBoundingClientRect();
      const right = r.left + r.width / 2 + toggle.offsetWidth / 2;
      gap = Math.round(next.getBoundingClientRect().left - right);
    }
    return {
      tableOverflow: Math.round(table.offsetWidth - wrap.clientWidth),
      pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      gap,
    };
  });
}

// Status shows once per row: in the row, or in its expanded row once folded.
async function statusCount(page) {
  return page.evaluate(() => {
    const table = [...document.querySelectorAll("main table")].find((t) => t.offsetParent && !t.closest(".bm_sr_only"));
    const row = table.querySelector("tbody tr");
    const detailRow = row.nextElementSibling?.id?.startsWith("row-detail-") ? row.nextElementSibling : null;
    return [row, detailRow]
      .filter(Boolean)
      .flatMap((r) => [...r.querySelectorAll("span")])
      .filter(
        (e) => e.offsetParent && /^(Pending|Cleared|Failed)$/.test(e.textContent.trim()) && e.children.length === 1,
      ).length;
  });
}

async function detail(page) {
  return page.evaluate(() => {
    const table = [...document.querySelectorAll("main table")].find((t) => t.offsetParent && !t.closest(".bm_sr_only"));
    const row = table.querySelector("tr[id^='row-detail-']");
    if (!row?.offsetParent) return null;
    const list = row.querySelector("dl");
    const items = [...list.children].filter((c) => c.offsetParent);
    return {
      fullWidth: Math.abs(list.getBoundingClientRect().left - table.getBoundingClientRect().left) < 2,
      oneColumn: new Set(items.map((i) => Math.round(i.getBoundingClientRect().left))).size <= 1,
    };
  });
}

for (const path of ["/dashboard", "/transactions"]) {
  test(`${path}: table rules at 81 widths (320–1920)`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto(path);
    const failures = [];
    for (let w = 320; w <= 1920; w += 20) {
      await page.setViewportSize({ width: w, height: 900 });
      await settle(page);
      const m = await measure(page);
      await settle(page); // the "+" click above re-renders the row
      const d = await detail(page);
      const status = await statusCount(page);
      const bad = [];
      if (m.tableOverflow > 0) bad.push(`table +${m.tableOverflow}px`);
      if (m.pageOverflow > 0) bad.push(`page +${m.pageOverflow}px`);
      if (status !== 1) bad.push(`status ×${status}`);
      if (m.gap !== null && m.gap < 8) bad.push(`"+" gap ${m.gap}px`);
      if (d && !d.fullWidth) bad.push("detail not full width");
      if (d && !d.oneColumn) bad.push("detail side by side");
      if (bad.length) failures.push(`${w}px: ${bad.join(", ")}`);
    }
    expect(failures).toEqual([]);
  });
}
