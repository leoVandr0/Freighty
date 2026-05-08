"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useNotificationsStore } from "@/store/notifications";
import { toast } from "@/hooks/use-toast";
import type { Database } from "@/types/database";

type Notification = Database["public"]["Tables"]["notifications"]["Row"];

export function useRealtimeNotifications(userId: string | null) {
  const { setNotifications, addNotification } = useNotificationsStore();

  useEffect(() => {
    if (!userId) return;
    const supabase = createClient();

    // Load initial
    supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20)
      .then(({ data }) => { if (data) setNotifications(data); });

    // Subscribe to new notifications
    const channel = supabase
      .channel(`notifications-${userId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
        (payload) => {
          const notif = payload.new as Notification;
          addNotification(notif);
          toast({ title: notif.title, description: notif.body });
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [userId, setNotifications, addNotification]);
}
