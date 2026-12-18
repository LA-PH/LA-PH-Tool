import { getSession } from "@/lib/auth";
import OwnerNav from "@/components/OwnerNav";
import FinanceClient from "./FinanceClient";

export default async function FinancePage() {
  const session = await getSession();
  if (!session) return null;

  return (
    <div className="premium-backdrop flex flex-1 flex-col">
      <OwnerNav session={session} active="/owner/finance" />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
        <FinanceClient />
      </main>
    </div>
  );
}
