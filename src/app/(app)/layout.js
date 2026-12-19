import SignedInShell from "@/components/layout/AppShell/SignedInShell";

/** Agency app — only agency members get here (SignedInShell switches the demo user if needed). */
export default function AppLayout({ children }) {
  return <SignedInShell area="agency">{children}</SignedInShell>;
}
