import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LoansClient from "@/components/LoansClient";

export default async function LoansPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return <LoansClient />;
}
