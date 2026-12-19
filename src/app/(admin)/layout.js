import SignedInShell from "@/components/layout/AppShell/SignedInShell";

/** BizzMoney's own team console (REBUILD_PLAN UI-8). Only staff get here. */
export default function AdminLayout({ children }) {
  return <SignedInShell area="admin">{children}</SignedInShell>;
}
