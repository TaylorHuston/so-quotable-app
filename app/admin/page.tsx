import ConvexClientProvider from "@/components/ConvexClientProvider";
import { AdminDashboard } from "./AdminDashboard";

export default function AdminPage() {
  return (
    <ConvexClientProvider>
      <AdminDashboard />
    </ConvexClientProvider>
  );
}
