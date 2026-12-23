"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2, MessageSquareText, Send, User } from "lucide-react";

type ConversationItem = {
    id: string;
    subject: string;
    status: string;
    last_message_at: string;
    buyer?: { id: string; full_name: string; email: string; phone?: string | null } | null;
    seller?: { id: string; full_name: string; email: string; company_name?: string | null } | null;
    properties?: { id: string; slug: string; title: string; unit_number: string } | null;
    projects?: { id: string; slug: string; name: string } | null;
};

type ThreadMessage = {
    id: string;
    body: string;
    created_at: string;
    sender_id: string;
    sender?: { id: string; full_name: string; email: string; role: string } | null;
};

export function MessagingInbox({
    scope,
    currentUserId,
    emptyText = "No conversations yet.",
}: {
    scope: "buyer" | "seller" | "admin" | "mine";
    currentUserId: string;
    emptyText?: string;
}) {
    const [conversations, setConversations] = useState<ConversationItem[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [messages, setMessages] = useState<ThreadMessage[]>([]);
    const [loadingList, setLoadingList] = useState(true);
    const [loadingThread, setLoadingThread] = useState(false);
    const [reply, setReply] = useState("");
    const [sending, setSending] = useState(false);

    useEffect(() => {
        let active = true;
        fetch(`/api/messages?scope=${scope}`)
            .then((res) => res.json())
            .then((json) => {
                if (!active) return;
                const list = (json.conversations ?? []) as ConversationItem[];
                setConversations(list);
                setSelectedId((prev) => prev ?? (list.length > 0 ? list[0].id : null));
            })
            .finally(() => {
                if (active) setLoadingList(false);
            });
        return () => {
            active = false;
        };
    }, [scope]);

    useEffect(() => {
        if (!selectedId) return;
        let active = true;
        fetch(`/api/messages/${selectedId}`)
            .then((res) => res.json())
            .then((json) => {
                if (!active) return;
                setMessages((json.messages ?? []) as ThreadMessage[]);
            })
            .finally(() => {
                if (active) setLoadingThread(false);
            });
        return () => {
            active = false;
        };
    }, [selectedId]);

    async function handleSend(e: FormEvent) {
        e.preventDefault();
        if (!selectedId || !reply.trim()) return;
        setSending(true);
        try {
            const res = await fetch(`/api/messages/${selectedId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ body: reply.trim() }),
            });
            if (res.ok) {
                const json = await res.json();
                setMessages((prev) => [...prev, json.message as ThreadMessage]);
                setReply("");
            }
        } finally {
            setSending(false);
        }
    }

    const active = conversations.find((c) => c.id === selectedId);

    if (loadingList) {
        return (
            <div className="flex items-center justify-center py-14 text-sm text-[#68727a]">
                <Loader2 size={18} className="mr-2 animate-spin" /> Loading messages...
            </div>
        );
    }

    if (conversations.length === 0) {
        return (
            <div className="rounded-2xl border border-[#061827]/10 bg-white px-6 py-14 text-center">
                <MessageSquareText size={38} className="mx-auto text-[#c3a77a]" />
                <p className="mt-3 text-sm font-medium text-[#061827]">{emptyText}</p>
            </div>
        );
    }

    return (
        <div className="grid min-h-[480px] overflow-hidden rounded-2xl border border-[#061827]/12 bg-white lg:grid-cols-[320px_1fr]">
            {/* Conversation List */}
            <aside className="max-h-[560px] divide-y divide-[#061827]/10 overflow-y-auto border-b border-[#061827]/10 lg:border-b-0 lg:border-r">
                {conversations.map((c) => {
                    const isSelected = c.id === selectedId;
                    return (
                        <button
                            key={c.id}
                            type="button"
                            onClick={() => setSelectedId(c.id)}
                            className={`w-full px-4 py-3.5 text-left transition ${
                                isSelected ? "bg-[#061827] text-[#f8f6f1]" : "hover:bg-[#f8f6f1]"
                            }`}
                        >
                            <p className="truncate text-sm font-semibold">{c.subject}</p>
                            <p
                                className={`mt-1 truncate text-xs ${
                                    isSelected ? "text-[#d8c09a]" : "text-[#68727a]"
                                }`}
                            >
                                {scope === "admin"
                                    ? `${c.buyer?.full_name || "Buyer"} ↔ ${c.seller?.full_name || "SAFIZ Team"}`
                                    : scope === "buyer"
                                      ? `Seller: ${c.seller?.full_name || "SAFIZ Team"}`
                                      : `Buyer: ${c.buyer?.full_name || "Buyer"}`}
                            </p>
                            <p
                                className={`mt-1 text-[10px] ${
                                    isSelected ? "text-white/60" : "text-[#91a0aa]"
                                }`}
                            >
                                {new Date(c.last_message_at).toLocaleString("en-PK", {
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                })}
                            </p>
                        </button>
                    );
                })}
            </aside>

            {/* Thread View */}
            <div className="flex flex-col">
                {active && (
                    <div className="border-b border-[#061827]/10 bg-[#f8f6f1] px-5 py-3.5">
                        <h3 className="text-sm font-bold text-[#061827]">{active.subject}</h3>
                        <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-[#68727a]">
                            <span>
                                <User size={11} className="mr-1 inline" />
                                Buyer: {active.buyer?.full_name} ({active.buyer?.email})
                            </span>
                            <span>
                                Seller: {active.seller?.full_name || "SAFIZ MARKETING"}
                            </span>
                        </p>
                    </div>
                )}

                <div className="flex-1 space-y-3 overflow-y-auto p-5" style={{ maxHeight: "390px" }}>
                    {loadingThread ? (
                        <div className="flex justify-center py-8 text-xs text-[#68727a]">
                            <Loader2 size={16} className="mr-2 animate-spin" /> Loading thread...
                        </div>
                    ) : (
                        messages.map((msg) => {
                            const mine = msg.sender_id === currentUserId;
                            return (
                                <div
                                    key={msg.id}
                                    className={`flex ${mine ? "justify-end" : "justify-start"}`}
                                >
                                    <div
                                        className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                                            mine
                                                ? "bg-[#061827] text-[#f8f6f1]"
                                                : "border border-[#061827]/10 bg-[#f8f6f1] text-[#061827]"
                                        }`}
                                    >
                                        <p className="mb-1 text-[10px] font-bold uppercase tracking-wider opacity-70">
                                            {msg.sender?.full_name || "Member"}{" "}
                                            {msg.sender?.role === "admin" ? "· Admin" : ""}
                                        </p>
                                        <p className="whitespace-pre-wrap">{msg.body}</p>
                                        <p className="mt-1 text-right text-[10px] opacity-55">
                                            {new Date(msg.created_at).toLocaleTimeString("en-PK", {
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })}
                                        </p>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                <form
                    onSubmit={handleSend}
                    className="flex gap-2 border-t border-[#061827]/10 p-3.5"
                >
                    <input
                        value={reply}
                        onChange={(e) => setReply(e.target.value)}
                        placeholder={
                            scope === "admin"
                                ? "Reply as SAFIZ MARKETING Admin..."
                                : "Type your reply..."
                        }
                        className="flex-1 rounded-xl border border-[#061827]/20 px-4 py-2.5 text-sm outline-none focus:border-[#c3a77a]"
                    />
                    <button
                        type="submit"
                        disabled={sending || !reply.trim()}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#c3a77a] px-4 py-2.5 text-sm font-bold text-[#061827] hover:bg-[#d8c09a] disabled:opacity-50"
                    >
                        {sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                        Send
                    </button>
                </form>
            </div>
        </div>
    );
}
