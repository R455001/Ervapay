/** Campaign / ad group / ad statuses → Badge tone + label (the label always names the state). */
export const AD_STATUS = {
  active: { tone: "success", label: "Active" },
  paused: { tone: "neutral", label: "Paused" },
  draft: { tone: "neutral", label: "Draft" },
  in_review: { tone: "info", label: "In review" },
  rejected: { tone: "danger", label: "Rejected" },
};

export const canToggle = (status) => status === "active" || status === "paused";
