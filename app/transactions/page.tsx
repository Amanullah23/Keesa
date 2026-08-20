import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import TransactionsClient from "@/components/TransactionsClient";

// Forces this route to always render on request instead of being statically
// prerendered at build time — sidesteps any useSearchParams/static-generation
// edge case entirely, regardless of cause.
export const dynamic = "force-dynamic";

export default async function TransactionsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return <TransactionsClient />;
}
