import { getSession } from "@/lib/auth";
import OwnerNav from "@/components/OwnerNav";
import DashboardClient from "./DashboardClient";

export default async function OwnerDashboardPage() {
  const session = await getSession();
  if (!session) return null; // proxy redirects before this can render

  return (
    <div className="premium-backdrop flex flex-1 flex-col">
      <OwnerNav session={session} active="/owner" />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
        <DashboardClient />
      </main>
    </div>
  );
}
