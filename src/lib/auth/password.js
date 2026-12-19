/**
 * Password rules — one list for the meter (client) and the check on the
 * server (register, reset, invite accept).
 */
export const PASSWORD_RULES = [
  { id: "length", label: "At least 10 characters", test: (p) => p.length >= 10 },
  { id: "case", label: "Upper and lowercase letters", test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { id: "number", label: "A number and a symbol", test: (p) => /\d/.test(p) && /[^A-Za-z0-9]/.test(p) },
  {
    id: "common",
    label: "Not a common password",
    test: (p) => p.length > 0 && !/(password|123456|qwerty|bizzmoney)/i.test(p),
  },
];

export const isStrongPassword = (p) =>
  typeof p === "string" && p.length <= 128 && PASSWORD_RULES.every((r) => r.test(p));
