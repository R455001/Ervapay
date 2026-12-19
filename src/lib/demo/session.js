"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { permissionsFor } from "@/lib/auth/permissions";
import { homePath } from "@/lib/auth/nav";
import { store } from "./store";

/**
 * Demo "session" — UI only, no server. The Role dropdown (next to the Demo
 * state switcher) picks which demo user you are; the choice is kept in this
 * browser. All demo data lives in memory in the browser and resets on reload.
 */

/** The Role dropdown: one demo user per role. Order = dropdown order. */
export const DEMO_ROLES = [
  { value: "u_alex", label: "Agency · Admin", area: "agency" },
  { value: "u_sarah", label: "Agency · Sub Admin", area: "agency" },
  { value: "u_maya", label: "Agency · Finance", area: "agency" },
  { value: "u_omar", label: "Agency · Ad Manager", area: "agency" },
  { value: "u_nina", label: "Business · Admin", area: "agency" },
  { value: "u_leo", label: "Business · Sub Admin", area: "agency" },
  { value: "u_ivy", label: "Business · Finance", area: "agency" },
  { value: "u_raj", label: "Business · Ad Manager", area: "agency" },
  { value: "u_clara", label: "Client · Admin", area: "client" },
  { value: "u_ben", label: "Client · Campaign manager", area: "client" },
  { value: "u_priya", label: "Super Admin", area: "admin" },
];

/** The user a page in this area falls back to when the chosen role belongs elsewhere. */
export const DEFAULT_USER_FOR_AREA = { agency: "u_alex", client: "u_clara", admin: "u_priya" };

export const useDemoSession = create(
  persist(
    (set) => ({
      userId: "u_alex",
      setUserId: (userId) => set({ userId }),
    }),
    { name: "bm-demo-user", storage: createJSONStorage(() => window.localStorage) },
  ),
);

/**
 * Bumped after every demo change (issue card, add funds…). Pages that read
 * demo data re-read it — the UI-only stand-in for refetching.
 */
const useDemoVersion = create((set) => ({ version: 0, bump: () => set((s) => ({ version: s.version + 1 })) }));
export const bumpDemoData = () => useDemoVersion.getState().bump();

const findUser = (id) => store().users.find((u) => u.id === id) ?? null;

/** A demo user, shaped for the UI (AppShell `user`), or null. */
export function userFor(id) {
  const u = findUser(id);
  if (!u) return null;
  const base = { id: u.id, name: u.name, email: u.email, twoFactorEnabled: u.twoFactorEnabled, title: u.title };
  if (u.kind === "admin")
    return { ...base, kind: "admin", role: u.role, permissions: [], businessName: "BizzMoney · Ops" };
  const business = store().businesses[u.businessId];
  if (!business) return { ...base, kind: "none", role: null, permissions: [] };
  const access = {
    ...base,
    kind: business.kind,
    role: u.role,
    permissions: permissionsFor({ role: u.role, accountType: business.kind }),
    businessId: business.id,
    businessName: business.name,
    businessStatus: "active",
  };
  return business.kind === "client" ? { ...access, clientId: business.id, agency: business.agency } : access;
}

/** The raw demo user record (for auth demo actions). */
export const currentRecord = () => findUser(useDemoSession.getState().userId);

/** The chosen demo user, outside React (demo actions). */
export async function getCurrentUser() {
  return userFor(useDemoSession.getState().userId);
}

/** Home of the chosen demo user (after sign-in: agency, client or staff app). */
export const currentHome = () => homePath(userFor(useDemoSession.getState().userId));

/** The chosen demo user — re-renders on role change and after demo changes. */
export function useCurrentUser() {
  const id = useDemoSession((s) => s.userId);
  useDemoVersion((s) => s.version);
  return userFor(id);
}

/**
 * Reads demo data in a client page: `useDemoData(() => listCards(id), [id])`.
 * Re-reads after every demo change. `undefined` until the first read finishes.
 */
export function useDemoData(read, deps = []) {
  const version = useDemoVersion((s) => s.version);
  const [data, setData] = useState(undefined);
  useEffect(() => {
    let live = true;
    Promise.resolve(read()).then((value) => live && setData(value));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, ...deps]);
  return data;
}

/** Settings → Security: 2FA state + signed-in devices (demo list). */
export function securityPropsFor(user) {
  if (!user) return { twoFactorEnabled: false, devices: [] };
  const all = store().devices[user.id] ?? demoDevices();
  store().devices[user.id] = all;
  return { twoFactorEnabled: user.twoFactorEnabled, devices: all };
}

function demoDevices() {
  return [
    { id: "dev_current", device: "Chrome on macOS", place: "IP 203.0.113.24", when: "Active now", current: true },
    { id: "dev_phone", device: "Safari on iPhone", place: "IP 198.51.100.7", when: "2 hours ago", current: false },
    { id: "dev_office", device: "Edge on Windows", place: "IP 192.0.2.41", when: "3 days ago", current: false },
  ];
}
