"use client";

import { api } from "@/convex/_generated/api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useQuery } from "convex/react";

export function AdminDashboard() {
  const viewer = useQuery(api.users.viewerAdminStatus);
  const users = useQuery(
    api.users.listForAdmin,
    viewer?.isAdmin ? { limit: 50 } : "skip",
  );

  if (viewer === undefined) {
    return (
      <main className="min-h-screen bg-background px-6 py-8">
        <section className="mx-auto flex w-full max-w-5xl flex-col gap-6">
          <h1 className="text-2xl font-semibold tracking-tight">
            Admin dashboard
          </h1>
          <p role="status" className="text-sm text-muted-foreground">
            Loading admin access...
          </p>
        </section>
      </main>
    );
  }

  if (!viewer.isAdmin) {
    return (
      <main className="min-h-screen bg-background px-6 py-8">
        <section className="mx-auto flex w-full max-w-5xl flex-col gap-4">
          <h1 className="text-2xl font-semibold tracking-tight">
            Access denied
          </h1>
          <p className="max-w-prose text-sm leading-6 text-muted-foreground">
            Your account is not authorized to view the admin dashboard.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background px-6 py-8">
      <section className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            Admin dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            User accounts with access to So Quoteable.
          </p>
        </div>

        <Card className="rounded-lg shadow-none">
          <CardHeader>
            <CardTitle>User accounts</CardTitle>
            <CardDescription>
              Showing the first {users?.length ?? 0} accounts.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {users === undefined ? (
              <p role="status" className="text-sm text-muted-foreground">
                Loading user accounts...
              </p>
            ) : users.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No user accounts found.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b text-muted-foreground">
                      <th scope="col" className="py-2 pr-4 font-medium">
                        Email
                      </th>
                      <th scope="col" className="px-4 py-2 font-medium">
                        Name
                      </th>
                      <th scope="col" className="px-4 py-2 font-medium">
                        Role
                      </th>
                      <th scope="col" className="px-4 py-2 font-medium">
                        Created
                      </th>
                      <th scope="col" className="py-2 pl-4 font-medium">
                        User ID
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user._id} className="border-b last:border-0">
                        <td className="py-3 pr-4">
                          {user.email ?? "No email"}
                        </td>
                        <td className="px-4 py-3">
                          {user.name ?? "Unnamed"}
                        </td>
                        <td className="px-4 py-3">
                          {user.isAdmin ? "Admin" : "User"}
                        </td>
                        <td className="px-4 py-3">
                          {new Date(user._creationTime).toLocaleString()}
                        </td>
                        <td className="py-3 pl-4 font-mono text-xs">
                          {user._id}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
