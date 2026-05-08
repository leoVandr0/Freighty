"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, MessageSquare } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getInitials, timeAgo } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { Database } from "@/types/database";

type Message = Database["public"]["Tables"]["chat_messages"]["Row"];

export interface Conversation {
  id: string;
  last_message: string | null;
  last_message_at: string | null;
  shipper_unread: number;
  driver: { id: string; full_name: string | null; avatar_url: string | null } | null;
  load: { title: string } | null;
}

interface ChatClientProps {
  conversations: Conversation[];
  currentUserId: string;
  role: "shipper" | "driver";
}

export function ChatClient({ conversations, currentUserId, role }: ChatClientProps) {
  const [selected, setSelected] = useState<Conversation | null>(conversations[0] ?? null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load messages for selected conversation
  useEffect(() => {
    if (!selected) return;
    const supabase = createClient();

    const load = async () => {
      const { data } = await supabase
        .from("chat_messages")
        .select("*")
        .eq("conversation_id", selected.id)
        .order("created_at", { ascending: true })
        .limit(100);
      setMessages(data ?? []);
    };
    load();

    // Realtime subscription
    const channel = supabase
      .channel(`chat-${selected.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "chat_messages", filter: `conversation_id=eq.${selected.id}` },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as Message]);
          // Simulate typing cleared
          setTyping(false);
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [selected?.id]);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || !selected || sending) return;
    setSending(true);
    const supabase = createClient();
    const content = input.trim();
    setInput("");
    await supabase.from("chat_messages").insert({
      conversation_id: selected.id,
      sender_id: currentUserId,
      content,
    });
    setSending(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex-1 flex overflow-hidden" style={{ height: "calc(100vh - 64px)" }}>
      {/* Conversation list */}
      <div className="w-72 bg-white border-r flex flex-col overflow-hidden shrink-0">
        <div className="p-4 border-b">
          <h3 className="font-semibold text-sm">Conversations</h3>
        </div>
        <div className="flex-1 overflow-y-auto divide-y">
          {conversations.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No conversations yet</p>
            </div>
          ) : (
            conversations.map((c) => {
              const unread = role === "shipper" ? c.shipper_unread : 0;
              const other = c.driver;
              return (
                <motion.button
                  key={c.id}
                  onClick={() => setSelected(c)}
                  whileHover={{ x: 2 }}
                  className={`w-full text-left p-3 transition-colors ${selected?.id === c.id ? "bg-brand-50" : "hover:bg-gray-50"}`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-xs font-bold shrink-0">
                      {getInitials(other?.full_name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium truncate">{other?.full_name ?? "Unknown"}</span>
                        {c.last_message_at && <span className="text-xs text-muted-foreground shrink-0">{timeAgo(c.last_message_at)}</span>}
                      </div>
                      <div className="text-xs text-muted-foreground truncate">{c.load?.title}</div>
                      {c.last_message && (
                        <div className="text-xs text-muted-foreground truncate mt-0.5">{c.last_message}</div>
                      )}
                    </div>
                    {unread > 0 && (
                      <span className="w-5 h-5 bg-brand-500 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {unread}
                      </span>
                    )}
                  </div>
                </motion.button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat panel */}
      {selected ? (
        <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">
          {/* Header */}
          <div className="bg-white border-b px-4 py-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-xs font-bold">
              {getInitials(selected.driver?.full_name)}
            </div>
            <div>
              <div className="font-medium text-sm">{selected.driver?.full_name}</div>
              <div className="text-xs text-muted-foreground">{selected.load?.title}</div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            <AnimatePresence initial={false}>
              {messages.map((msg) => {
                const isMine = msg.sender_id === currentUserId;
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className={cn("flex", isMine ? "justify-end" : "justify-start")}
                  >
                    <div className={cn(
                      "max-w-xs lg:max-w-sm rounded-2xl px-4 py-2.5 text-sm",
                      isMine
                        ? "bg-brand-500 text-white rounded-br-sm"
                        : "bg-white text-foreground shadow-sm rounded-bl-sm"
                    )}>
                      <p>{msg.content}</p>
                      <p className={cn("text-xs mt-0.5", isMine ? "text-brand-100" : "text-muted-foreground")}>
                        {timeAgo(msg.created_at)}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
              {typing && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex justify-start"
                >
                  <div className="bg-white rounded-2xl px-4 py-3 shadow-sm flex items-center gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.12 }}
                        className="w-2 h-2 bg-gray-400 rounded-full"
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="bg-white border-t p-3">
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
                className="flex-1 bg-gray-100 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={sendMessage}
                disabled={!input.trim() || sending}
                className="w-10 h-10 bg-brand-500 text-white rounded-full flex items-center justify-center disabled:opacity-50 hover:bg-brand-600 transition-colors"
              >
                <Send className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">Select a conversation</p>
          </div>
        </div>
      )}
    </div>
  );
}
