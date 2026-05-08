import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { ChatClient, type Conversation } from "@/components/chat/chat-client";

export const metadata = { title: "Messages" };

export default async function ShipperChatPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: conversations } = await supabase
    .from("conversations")
    .select(`id, last_message, last_message_at, shipper_unread,
      driver:profiles!conversations_driver_id_fkey(id, full_name, avatar_url),
      load:loads(title)`)
    .eq("shipper_id", user!.id)
    .order("last_message_at", { ascending: false });

  return (
    <>
      <DashboardHeader title="Messages" />
      <ChatClient conversations={(conversations as unknown as Conversation[]) ?? []} currentUserId={user!.id} role="shipper" />
    </>
  );
}
