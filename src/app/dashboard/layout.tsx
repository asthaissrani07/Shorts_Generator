import { syncUserToDatabase } from "@/app/actions/user";
import { DashboardSidebar } from "@/components/dashboard/sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await syncUserToDatabase();

  return (
    <div className="flex min-h-screen bg-zinc-50">
      <DashboardSidebar />
      <div className="flex flex-1 flex-col bg-zinc-50">{children}</div>
    </div>
  );
}
