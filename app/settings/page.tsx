import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SettingsClient from "@/components/SettingsClient";

export default async function SettingsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <SettingsClient
      email={user.email ?? ""}
      displayName={(user.user_metadata?.display_name as string) ?? ""}
      avatarUrl={(user.user_metadata?.avatar_url as string) ?? ""}
      createdAt={user.created_at}
    />
  );
}
