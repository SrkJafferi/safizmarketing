"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, MessageSquareText, Send, X } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";

export function MessageSellerButton({
    propertyId,
    projectId,
    subject,
    label = "Message Seller",
    className = "",
}: {
    propertyId?: string;
    projectId?: string;
    subject: string;
    label?: string;
    className?: string;
}) {
    const { user, openSellModal } = useAuth();
    const [open, setOpen] = useState(false);
    const [body, setBody] = useState(
        `Hello, I would like more details about "${subject}".`,
    );
    const [sending, setSending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [sent, setSent] = useState(false);

    function handleOpen() {
        if (!user) {
            openSellModal("login");
            return;
        }
        setSent(false);
        setError(null);
        setOpen(true);
    }

    async function handleSend(e: FormEvent) {
        e.preventDefault();
        setSending(true);
        setError(null);
        try {
            const res = await fetch("/api/messages", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    property_id: propertyId || null,
                    project_id: projectId || null,
                    subject,
                    body: body.trim(),
                }),
            });
            const json = await res.json();
            if (!res.ok) {
                setError(json.error || "Could not send message.");
                return;
            }
            setSent(true);
        } catch {
            setError("Network error. Please try again.");
        } finally {
            setSending(false);
        }
    }

    return (
        <>
            <button
                type="button"
                onClick={handleOpen}
                className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#061827] px-5 py-3 text-sm font-bold text-[#f8f6f1] transition hover:bg-[#0e2d47] ${className}`}
            >
                <MessageSquareText size={17} className="text-[#c3a77a]" />
                <span>{label}</span>
            </button>

            {open && (
                <div
                    className="fixed inset-0 z-[110] flex items-center justify-center bg-[#061827]/75 p-4 backdrop-blur-sm"
                    role="dialog"
                    aria-modal="true"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setOpen(false);
                    }}
                >
                    <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between bg-[#061827] px-5 py-4 text-[#f8f6f1]">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-[#d8c09a]">
                                    Direct Message
                                </p>
                                <h3 className="text-base font-semibold">{subject}</h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="rounded-lg p-1.5 text-white/75 hover:bg-white/10 hover:text-white"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-5">
                            {sent ? (
                                <div className="py-4 text-center">
                                    <CheckCircle2 size={44} className="mx-auto text-emerald-600" />
                                    <h4 className="mt-3 text-lg font-semibold text-[#061827]">
                                        Message Sent!
                                    </h4>
                                    <p className="mt-1 text-sm text-[#68727a]">
                                        Your message has been sent to the seller and the SAFIZ
                                        MARKETING team. You will receive replies in your Buyer
                                        Portal and by email.
                                    </p>
                                    <div className="mt-5 flex justify-center gap-3">
                                        <Link
                                            href="/buyer?tab=messages"
                                            onClick={() => setOpen(false)}
                                            className="rounded-xl bg-[#061827] px-4 py-2.5 text-sm font-bold text-white"
                                        >
                                            Open Buyer Messages
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => setOpen(false)}
                                            className="rounded-xl border border-[#061827]/20 px-4 py-2.5 text-sm font-semibold text-[#061827]"
                                        >
                                            Close
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <form onSubmit={handleSend} className="space-y-4">
                                    <div>
                                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                            Your Message
                                        </label>
                                        <textarea
                                            required
                                            rows={5}
                                            value={body}
                                            onChange={(e) => setBody(e.target.value)}
                                            className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-3 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                                            placeholder="Write your question, offer or visit request..."
                                        />
                                    </div>
                                    {error && (
                                        <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                                            {error}
                                        </p>
                                    )}
                                    <button
                                        type="submit"
                                        disabled={sending}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c3a77a] px-5 py-3 text-sm font-bold text-[#061827] hover:bg-[#d8c09a] disabled:opacity-60"
                                    >
                                        {sending ? (
                                            <Loader2 size={16} className="animate-spin" />
                                        ) : (
                                            <Send size={15} />
                                        )}
                                        Send Message to Seller
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
