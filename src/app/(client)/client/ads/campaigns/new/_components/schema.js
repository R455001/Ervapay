import { z } from "zod";
import { parseUsDate } from "@/lib/utils/masks";
import { TEXT_LIMITS } from "@/lib/ads/specs";
import { formatMoney } from "@/lib/utils/format";

/** Days a campaign can spend for: start → end, or 30 days when it has no end. */
export function spendDays(start, end) {
  const s = parseUsDate(start);
  const e = parseUsDate(end);
  if (!s) return 0;
  if (!e) return 30;
  return Math.max(0, Math.round((e - s) / 86400000) + 1);
}

/** Most this campaign could spend, from budget + dates. */
export function maxSpend({ budgetType, budget, start, end }) {
  if (!(budget > 0)) return 0;
  return budgetType === "lifetime" ? budget : budget * spendDays(start, end);
}

/** Step → fields to validate on Continue. */
export const STEP_FIELDS = [
  ["name", "platform", "accountId", "objective", "budgetType", "budget", "start", "end"],
  [
    "groupName",
    "locations",
    "ageMin",
    "ageMax",
    "gender",
    "placements",
    "manualPlacements",
    "schedule",
    "bid",
    "bidCap",
  ],
  ["ads"],
];

const adSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(2, "Name the ad"),
  format: z.enum(["image", "video", "carousel"]),
  creativeId: z.string({ error: "Pick a creative" }).min(1, "Pick a creative"),
  primary: z.string().trim().min(1, "Write the primary text").max(TEXT_LIMITS.primary.max, "Too long for any platform"),
  headline: z.string().trim().min(1, "Write a headline").max(TEXT_LIMITS.headline.max, "Too long for any platform"),
  description: z.string().trim().max(TEXT_LIMITS.description.max, "Too long").optional(),
  cta: z.string().min(1),
  url: z
    .string()
    .trim()
    .refine((v) => /^https:\/\/[^\s.]+\.[^\s]+$/.test(v), "Use a full https:// link"),
  utm: z.string().trim().optional(),
});

/** Whole-campaign schema. `available` = wallet + credit the client can use. */
export const builderSchema = (available) =>
  z
    .object({
      name: z.string().trim().min(3, "Name the campaign"),
      platform: z.string().min(1, "Choose a platform"),
      accountId: z.string().min(1, "Choose an ad account"),
      objective: z.string().min(1, "Choose an objective"),
      budgetType: z.enum(["daily", "lifetime"]),
      budget: z.number({ error: "Enter a budget" }).nullable(),
      start: z.string(),
      end: z.string(),
      groupName: z.string().trim().min(2, "Name the ad group"),
      locations: z.array(z.string()).min(1, "Add at least one location"),
      ageMin: z.string(),
      ageMax: z.string(),
      gender: z.enum(["all", "women", "men"]),
      interests: z.array(z.string()),
      excludeCustomers: z.boolean(),
      placements: z.enum(["auto", "manual"]),
      manualPlacements: z.array(z.string()),
      schedule: z.enum(["always", "hours"]),
      bid: z.enum(["lowest", "cap"]),
      bidCap: z.number().nullable(),
      ads: z.array(adSchema).min(1, "Add at least one ad"),
    })
    .superRefine((v, ctx) => {
      const issue = (path, message) => ctx.addIssue({ code: "custom", path: [path], message });
      if (!(v.budget > 0)) issue("budget", "Enter a budget");
      const s = parseUsDate(v.start);
      const e = parseUsDate(v.end);
      if (!s) issue("start", "Enter a start date as MM/DD/YYYY");
      if (v.end && !e) issue("end", "Enter an end date as MM/DD/YYYY");
      if (v.budgetType === "lifetime" && !v.end) issue("end", "A lifetime budget needs an end date");
      if (s && e && e < s) issue("end", "The end date is before the start date");
      const max = maxSpend(v);
      if (v.budget > 0 && max > available)
        issue(
          "budget",
          `This could spend ${formatMoney(max)}, more than the ${formatMoney(available)} you have. Lower the budget or dates, or request funds.`,
        );
      const lo = ["18", "25", "35", "45", "55", "65+"].indexOf(v.ageMin);
      const hi = ["18", "25", "35", "45", "55", "65+"].indexOf(v.ageMax);
      if (hi < lo) issue("ageMax", "The upper age is below the lower age");
      if (v.placements === "manual" && !v.manualPlacements.length)
        issue("manualPlacements", "Pick at least one placement");
      if (v.bid === "cap" && !(v.bidCap > 0)) issue("bidCap", "Enter a cost cap");
    });
