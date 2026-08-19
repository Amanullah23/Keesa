import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import NotesClient from "@/components/NotesClient";

export default async function NotesPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return <NotesClient />;
}
