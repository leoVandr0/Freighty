import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { ChatClient, type Conversation } from "@/components/chat/chat-client";

export const metadata = { title: "Messages" };

export default async function DriverChatPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: conversations } = await supabase
    .from("conversations")
    .select(`id, last_message, last_message_at, driver_unread,
      driver:profiles!conversations_driver_id_fkey(id, full_name, avatar_url),
      shipper:profiles!conversations_shipper_id_fkey(id, full_name, avatar_url),
      load:loads(title)`)
    .eq("driver_id", user!.id)
    .order("last_message_at", { ascending: false });

  const normalized = (conversations as unknown as Conversation[]) ?? [];

  return (
    <>
      <DashboardHeader title="Messages" />
      <ChatClient conversations={normalized} currentUserId={user!.id} role="driver" />
    </>
  );
}
