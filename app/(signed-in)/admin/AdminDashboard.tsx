"use client";

import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { PeopleAdmin } from "./PeopleAdmin";

export function AdminDashboard() {
  const searchParams = useSearchParams();
  const viewer = useQuery(api.users.viewerAdminStatus);
  const claimConfiguredAdmin = useMutation(api.users.claimConfiguredAdmin);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [isClaimingAdmin, setIsClaimingAdmin] = useState(false);
  const forceFailureForTest =
    searchParams.get("sq003ListFailure") === "1" ? true : undefined;
  const users = useQuery(
    api.users.listForAdmin,
    viewer?.isAdmin
      ? forceFailureForTest === true
        ? { limit: 50, forceFailureForTest }
        : { limit: 50 }
      : "skip",
  );

  function claimAdminAccess() {
    if (isClaimingAdmin) {
      return;
    }

    setIsClaimingAdmin(true);
    setClaimError(null);
    claimConfiguredAdmin({})
      .catch((error) => {
        setClaimError(
          error instanceof Error
            ? error.message
            : "Admin access could not be activated.",
        );
      })
      .finally(() => {
        setIsClaimingAdmin(false);
      });
  }

  if (viewer === undefined) {
    return (
      <section className="grid gap-4">
        <h1 className="mb-2 text-[28px] font-semibold leading-[1.15]">
          Checking access
        </h1>
        <p role="status" className="text-sm text-muted-foreground">
          Checking admin access...
        </p>
      </section>
    );
  }

  if (!viewer.isAdmin) {
    return (
      <section className="grid gap-4">
        <h1 className="mb-2 text-[28px] font-semibold leading-[1.15]">
          Access denied
        </h1>
        <p className="max-w-prose text-sm leading-6 text-muted-foreground">
          Your account is not authorized to view the admin dashboard.
        </p>
        {viewer.canClaimAdmin ? (
          <div className="grid gap-2">
            <div>
              <Button
                type="button"
                disabled={isClaimingAdmin}
                onClick={claimAdminAccess}
              >
                {isClaimingAdmin ? "Activating..." : "Activate admin access"}
              </Button>
            </div>
            {claimError ? (
              <p role="alert" className="text-sm text-destructive">
                {claimError}
              </p>
            ) : null}
          </div>
        ) : null}
      </section>
    );
  }

  return (
    <section className="grid gap-[18px]">
      <div className="mb-[4px] flex items-end justify-between gap-5 max-[820px]:flex-col max-[820px]:items-stretch">
        <div>
          <h1 className="mb-2 text-[28px] font-semibold leading-[1.15]">
            Admin dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Operational controls for So Quotable.
          </p>
        </div>
        <div className="rounded-full border border-border px-2.5 py-1.5 text-[13px] text-muted-foreground">
          Admin
        </div>
      </div>

      <div className="grid grid-cols-[1.45fr_.85fr] gap-[18px] max-[820px]:grid-cols-1">
        <section className="overflow-x-auto rounded-md border border-border bg-card">
          <div className="flex items-center justify-between gap-3 border-b border-border px-[18px] py-4">
            <h2 className="text-base font-bold">User accounts</h2>
            <span className="text-xs text-muted-foreground">
              Showing {users?.length ?? 0} accounts
            </span>
          </div>

          {users === undefined ? (
            <p role="status" className="p-[18px] text-sm text-muted-foreground">
              Loading user accounts...
            </p>
          ) : users.length === 0 ? (
            <p className="p-[18px] text-sm text-muted-foreground">
              No user accounts found.
            </p>
          ) : (
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr>
                  <th className="border-b border-border px-[18px] py-[13px] text-xs font-bold uppercase text-muted-foreground">
                    Email
                  </th>
                  <th className="border-b border-border px-[18px] py-[13px] text-xs font-bold uppercase text-muted-foreground">
                    Name
                  </th>
                  <th className="border-b border-border px-[18px] py-[13px] text-xs font-bold uppercase text-muted-foreground">
                    Role
                  </th>
                  <th className="border-b border-border px-[18px] py-[13px] text-xs font-bold uppercase text-muted-foreground">
                    Created
                  </th>
                  <th className="border-b border-border px-[18px] py-[13px] text-xs font-bold uppercase text-muted-foreground">
                    User ID
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id} className="last:[&_td]:border-b-0">
                    <td className="whitespace-nowrap border-b border-border px-[18px] py-[13px]">
                      {user.email ?? "No email"}
                    </td>
                    <td className="whitespace-nowrap border-b border-border px-[18px] py-[13px]">
                      {user.name ?? "Unnamed"}
                    </td>
                    <td className="whitespace-nowrap border-b border-border px-[18px] py-[13px]">
                      <span
                        className={
                          user.isAdmin
                            ? "inline-flex min-h-6 items-center rounded-full border border-[hsl(var(--sq-accent)/0.45)] px-2 text-xs font-semibold text-[hsl(var(--sq-accent))]"
                            : "inline-flex min-h-6 items-center rounded-full border border-border px-2 text-xs font-semibold text-muted-foreground"
                        }
                      >
                        {user.isAdmin ? "Admin" : "User"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap border-b border-border px-[18px] py-[13px]">
                      {new Date(user._creationTime).toLocaleString()}
                    </td>
                    <td className="whitespace-nowrap border-b border-border px-[18px] py-[13px] font-mono text-xs text-[hsl(var(--sq-mono))]">
                      {user._id}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <aside className="grid gap-[18px]">
          <section className="rounded-md border border-border bg-card">
            <div className="flex items-center justify-between gap-3 border-b border-border px-[18px] py-4">
              <h2 className="text-base font-bold">Overview</h2>
              <span className="text-xs text-muted-foreground">Today</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 p-[18px]">
              <div className="rounded-md border border-border bg-[hsl(var(--panel-2))] p-3.5">
                <strong className="block text-[28px] leading-none">
                  {users?.length ?? 0}
                </strong>
                <span className="mt-2 block text-xs text-muted-foreground">
                  Total users
                </span>
              </div>
              <div className="rounded-md border border-border bg-[hsl(var(--panel-2))] p-3.5">
                <strong className="block text-[28px] leading-none">
                  {users?.filter((user) => user.isAdmin).length ?? 0}
                </strong>
                <span className="mt-2 block text-xs text-muted-foreground">
                  Admins
                </span>
              </div>
            </div>
          </section>

          <section className="rounded-md border border-border bg-card">
            <div className="flex items-center justify-between gap-3 border-b border-border px-[18px] py-4">
              <h2 className="text-base font-bold">Access model</h2>
              <span className="text-xs text-muted-foreground">SQ-003</span>
            </div>
            <div className="grid gap-3 p-[18px] text-[13px] leading-[1.45] text-muted-foreground">
              <div className="grid grid-cols-[9px_1fr] items-start gap-2.5">
                <span className="mt-1.5 h-[9px] w-[9px] rounded-full bg-[hsl(var(--sq-green))]" />
                <span>Admin access is read from server-trusted user data.</span>
              </div>
              <div className="grid grid-cols-[9px_1fr] items-start gap-2.5">
                <span className="mt-1.5 h-[9px] w-[9px] rounded-full bg-[hsl(var(--sq-accent))]" />
                <span>User management actions stay out of scope.</span>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <PeopleAdmin />
    </section>
  );
}
