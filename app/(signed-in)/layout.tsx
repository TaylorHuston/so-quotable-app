import ConvexClientProvider from "@/components/ConvexClientProvider";
import type { ReactNode } from "react";
import { SignedInShell } from "./_components/SignedInShell";

export default function SignedInLayout({ children }: { children: ReactNode }) {
  return (
    <ConvexClientProvider>
      <SignedInShell>{children}</SignedInShell>
    </ConvexClientProvider>
  );
}
