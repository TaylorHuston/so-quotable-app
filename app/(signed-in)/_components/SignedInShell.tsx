"use client";

import { api } from "@/convex/_generated/api";
import { useAuthActions } from "@convex-dev/auth/react";
import { cn } from "@/lib/utils";
import { useQuery } from "convex/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { ReactNode } from "react";

const navItems: Array<{
  href: string;
  label: string;
  adminOnly?: boolean;
}> = [
  { href: "/generator", label: "Generator" },
  { href: "/admin", label: "Admin", adminOnly: true },
];

export function SignedInShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const viewer = useQuery(api.users.viewerAdminStatus);
  const mainLabel = pathname.startsWith("/admin")
    ? "Admin dashboard"
    : "Quote generator";
  const visibleNavItems = navItems.filter(
    (item) => !item.adminOnly || viewer?.isAdmin,
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex min-h-[60px] items-center justify-between gap-6 border-b border-border bg-[hsl(var(--nav))] px-6 max-[820px]:flex-col max-[820px]:items-start max-[820px]:px-4 max-[820px]:py-3">
        <Link href="/generator" className="whitespace-nowrap font-[780]">
          So <span className="text-[hsl(var(--sq-accent))]">Quotable</span>
        </Link>

        <nav
          aria-label="Primary"
          className="flex flex-wrap items-center gap-0.5 text-sm text-muted-foreground"
        >
          {visibleNavItems.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-2 transition-colors hover:text-foreground",
                  active && "bg-[hsl(var(--sq-active))] text-foreground",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <SignOutButton />
      </header>

      <main
        aria-label={mainLabel}
        className="mx-auto w-[min(1180px,calc(100%_-_32px))] py-7 pb-11"
      >
        {children}
      </main>
    </div>
  );
}

function SignOutButton() {
  const { signOut } = useAuthActions();
  const [isSigningOut, setIsSigningOut] = useState(false);

  return (
    <button
      type="button"
      disabled={isSigningOut}
      onClick={() => {
        setIsSigningOut(true);
        signOut()
          .then(() => {
            window.location.replace("/signin");
          })
          .catch(() => {
            setIsSigningOut(false);
          });
      }}
      className="min-h-8 rounded-full border border-border px-2.5 py-1.5 text-[13px] text-muted-foreground transition-colors hover:border-[hsl(var(--sq-accent)/0.5)] hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isSigningOut ? "Signing out..." : "Sign out"}
    </button>
  );
}
