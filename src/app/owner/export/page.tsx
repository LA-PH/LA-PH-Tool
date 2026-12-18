import { getSession } from "@/lib/auth";
import OwnerNav from "@/components/OwnerNav";
import ExportClient from "./ExportClient";

export default async function ExportPage() {
  const session = await getSession();
  if (!session) return null;

  return (
    <div className="premium-backdrop flex flex-1 flex-col">
      <OwnerNav session={session} active="/owner/export" />
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
        <ExportClient />
      </main>
    </div>
  );
}
