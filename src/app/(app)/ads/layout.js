import { AgencyOnlyPage } from "@/components/layout/AppShell/SignedInShell";

/** Agency-only section — a normal business sees a note instead. */
export default function Layout({ children }) {
  return <AgencyOnlyPage>{children}</AgencyOnlyPage>;
}
