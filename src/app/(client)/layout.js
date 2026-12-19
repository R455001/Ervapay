import SignedInShell from "@/components/layout/AppShell/SignedInShell";

/**
 * The client's own app (REBUILD_PLAN §0.1): same shell, client navigation,
 * the agency's name. Only client members get here.
 */
export default function ClientLayout({ children }) {
  return <SignedInShell area="client">{children}</SignedInShell>;
}
