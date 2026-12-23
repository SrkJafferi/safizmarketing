"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
    Check,
    CheckCircle2,
    Crown,
    Loader2,
    ShieldCheck,
    Sparkles,
    Trash2,
    UploadCloud,
    X,
} from "lucide-react";
import { PACKAGES, type PackagePlan } from "@/lib/packages";
import { useAuth } from "@/components/providers/auth-provider";
import { createClient } from "@/lib/supabase/client";

export function PackagesGrid({ packages = PACKAGES }: { packages?: PackagePlan[] }) {
    const { user, openSellModal } = useAuth();
    const [selected, setSelected] = useState<PackagePlan | null>(null);
    const [paymentMethod, setPaymentMethod] = useState<"bank_transfer" | "jazzcash" | "easypaisa">("bank_transfer");
    const [reference, setReference] = useState("");
    const [notes, setNotes] = useState("");
    const [proofUrl, setProofUrl] = useState("");
    const [uploadingProof, setUploadingProof] = useState(false);
    const [busy, setBusy] = useState(false);
    const [statusMsg, setStatusMsg] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    function handleChoose(plan: PackagePlan) {
        if (!user) {
            openSellModal("signup");
            return;
        }
        setStatusMsg(null);
        setError(null);
        setReference("");
        setNotes("");
        setProofUrl("");
        setSelected(plan);
    }

    async function handleProofUpload(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file || !user) return;
        if (file.size > 10 * 1024 * 1024) {
            setError("Payment receipt must be under 10MB.");
            e.target.value = "";
            return;
        }
        setUploadingProof(true);
        setError(null);
        try {
            const supabase = createClient();
            const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
            const path = `${user.id}/payments/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
            const { error: upErr } = await supabase.storage
                .from("property-media")
                .upload(path, file, { upsert: false });
            if (upErr) {
                setError(`Upload failed: ${upErr.message}`);
                return;
            }
            const { data } = supabase.storage.from("property-media").getPublicUrl(path);
            setProofUrl(data.publicUrl);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not upload receipt.");
        } finally {
            setUploadingProof(false);
            e.target.value = "";
        }
    }

    async function submitRequest(e: FormEvent) {
        e.preventDefault();
        if (!selected) return;
        setBusy(true);
        setError(null);
        const combinedNotes = [notes.trim(), proofUrl ? `Receipt: ${proofUrl}` : ""]
            .filter(Boolean)
            .join("\n");
        try {
            const res = await fetch("/api/subscriptions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    package_id: selected.id,
                    payment_method: selected.pricePkr === 0 ? "free" : paymentMethod,
                    payment_reference: reference.trim(),
                    payment_notes: combinedNotes,
                }),
            });
            const json = await res.json();
            if (!res.ok) {
                setError(json.error || "Request failed.");
                return;
            }
            setStatusMsg(json.message || "Package request submitted!");
        } catch {
            setError("Network error. Please try again.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            <div className="grid gap-6 lg:grid-cols-3">
                {packages.map((plan) => {
                    const Icon =
                        plan.id === "business"
                            ? Crown
                            : plan.id === "pro"
                              ? Sparkles
                              : ShieldCheck;
                    return (
                        <article
                            key={plan.id}
                            className={`relative flex flex-col rounded-2xl border p-7 transition ${
                                plan.isPopular
                                    ? "border-[#c3a77a] bg-[#061827] text-[#f8f6f1] shadow-2xl lg:-translate-y-2"
                                    : "border-[#061827]/12 bg-white text-[#061827] shadow-sm hover:border-[#c3a77a]/60"
                            }`}
                        >
                            {plan.isPopular && (
                                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#c3a77a] px-4 py-1 text-[11px] font-bold uppercase tracking-wider text-[#061827]">
                                    Most Popular
                                </span>
                            )}
                            <div className="flex items-center justify-between">
                                <span
                                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${
                                        plan.isPopular ? "bg-[#c3a77a]/20 text-[#d8c09a]" : "bg-[#f8f6f1] text-[#8b7654]"
                                    }`}
                                >
                                    <Icon size={22} />
                                </span>
                                <span
                                    className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                                        plan.isPopular ? "bg-white/10 text-[#d8c09a]" : "bg-[#f8f6f1] text-[#68727a]"
                                    }`}
                                >
                                    {plan.billingCycle === "free" ? "Forever Free" : "Monthly"}
                                </span>
                            </div>

                            <h2 className="mt-5 text-2xl font-semibold">{plan.name}</h2>
                            <p
                                className={`mt-1.5 text-sm ${
                                    plan.isPopular ? "text-white/70" : "text-[#68727a]"
                                }`}
                            >
                                {plan.tagline}
                            </p>

                            <div className="my-6 border-y border-current/10 py-5">
                                <div className="flex items-baseline gap-1.5">
                                    <span className="text-sm font-semibold opacity-75">Rs</span>
                                    <strong className="text-4xl font-bold tracking-tight">
                                        {plan.pricePkr.toLocaleString("en-PK")}
                                    </strong>
                                    <span className="text-sm opacity-70">
                                        {plan.billingCycle === "free" ? "/ free" : "/ month"}
                                    </span>
                                </div>
                            </div>

                            <ul className="mb-8 flex-1 space-y-3 text-sm">
                                {plan.features.map((feat) => (
                                    <li key={feat} className="flex items-start gap-2.5">
                                        <Check
                                            size={16}
                                            className={`mt-0.5 shrink-0 ${
                                                plan.isPopular ? "text-[#d8c09a]" : "text-emerald-600"
                                            }`}
                                        />
                                        <span className={plan.isPopular ? "text-white/85" : "text-[#2c3a45]"}>
                                            {feat}
                                        </span>
                                    </li>
                                ))}
                            </ul>

                            <button
                                type="button"
                                onClick={() => handleChoose(plan)}
                                className={`w-full rounded-xl px-5 py-3.5 text-sm font-bold transition ${
                                    plan.isPopular
                                        ? "bg-[#c3a77a] text-[#061827] hover:bg-[#d8c09a]"
                                        : "bg-[#061827] text-[#f8f6f1] hover:bg-[#0e2d47]"
                                }`}
                            >
                                {plan.pricePkr === 0
                                    ? "Start Free Basic"
                                    : `Upgrade to ${plan.name}`}
                            </button>
                        </article>
                    );
                })}
            </div>

            {selected && (
                <div
                    className="fixed inset-0 z-[110] flex items-center justify-center bg-[#061827]/75 p-4 backdrop-blur-sm"
                    role="dialog"
                    aria-modal="true"
                    data-lenis-prevent
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setSelected(null);
                    }}
                >
                    <div className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                        <div className="flex shrink-0 items-center justify-between bg-[#061827] px-6 py-4 text-[#f8f6f1]">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-[#d8c09a]">
                                    Package Activation
                                </p>
                                <h3 className="text-lg font-semibold">
                                    {selected.name} — Rs {selected.pricePkr.toLocaleString("en-PK")}
                                    {selected.pricePkr > 0 ? "/mo" : ""}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelected(null)}
                                className="rounded-lg p-1.5 text-white/75 hover:bg-white/10"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="overflow-y-auto p-6" data-lenis-prevent>
                            {statusMsg ? (
                                <div className="py-4 text-center">
                                    <CheckCircle2 size={46} className="mx-auto text-emerald-600" />
                                    <p className="mt-3 text-sm leading-relaxed text-[#061827]">
                                        {statusMsg}
                                    </p>
                                    <div className="mt-5 flex justify-center gap-3">
                                        <Link
                                            href="/dashboard"
                                            className="rounded-xl bg-[#061827] px-5 py-2.5 text-sm font-bold text-white"
                                        >
                                            Go to Seller Dashboard
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => setSelected(null)}
                                            className="rounded-xl border border-[#061827]/20 px-4 py-2.5 text-sm font-semibold text-[#061827]"
                                        >
                                            Close
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <form onSubmit={submitRequest} className="space-y-4">
                                    {selected.pricePkr > 0 ? (
                                        <>
                                            <div className="rounded-xl border border-[#c3a77a]/40 bg-[#f8f6f1] p-4 text-xs leading-relaxed text-[#2c3a45]">
                                                <strong className="block text-[#061827]">
                                                    Payment Instructions
                                                </strong>
                                                Amount: <strong>Rs {selected.pricePkr.toLocaleString("en-PK")}</strong>. Transfer using Bank Transfer, JazzCash, or EasyPaisa, enter your transaction reference ID, and optionally upload a screenshot of your payment receipt. Confirmation is sent from support@safizmarketing.com.
                                            </div>
                                            <div>
                                                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                                    Payment Method
                                                </label>
                                                <select
                                                    value={paymentMethod}
                                                    onChange={(e) =>
                                                        setPaymentMethod(
                                                            e.target.value as
                                                                | "bank_transfer"
                                                                | "jazzcash"
                                                                | "easypaisa",
                                                        )
                                                    }
                                                    className="w-full rounded-lg border border-[#061827]/20 px-3.5 py-2.5 text-sm"
                                                >
                                                    <option value="bank_transfer">Bank Transfer</option>
                                                    <option value="jazzcash">JazzCash</option>
                                                    <option value="easypaisa">EasyPaisa</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                                    Transaction / Reference ID
                                                </label>
                                                <input
                                                    type="text"
                                                    value={reference}
                                                    onChange={(e) => setReference(e.target.value)}
                                                    placeholder="e.g. TXN-123456789 (or leave blank to pay later)"
                                                    className="w-full rounded-lg border border-[#061827]/20 px-3.5 py-2.5 text-sm"
                                                />
                                            </div>
                                            <div>
                                                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                                    Payment Receipt Screenshot (Optional)
                                                </label>
                                                {proofUrl ? (
                                                    <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs">
                                                        <a
                                                            href={proofUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="truncate font-semibold text-emerald-800 underline"
                                                        >
                                                            Receipt uploaded — Preview ↗
                                                        </a>
                                                        <button
                                                            type="button"
                                                            onClick={() => setProofUrl("")}
                                                            className="rounded-lg p-1 text-red-600 hover:bg-red-100"
                                                            aria-label="Remove receipt"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#c3a77a]/65 bg-[#f8f6f1] px-4 py-4 text-xs font-semibold text-[#061827] hover:border-[#061827]">
                                                        {uploadingProof ? (
                                                            <Loader2 size={16} className="animate-spin" />
                                                        ) : (
                                                            <UploadCloud size={18} className="text-[#8b7654]" />
                                                        )}
                                                        <span>
                                                            {uploadingProof
                                                                ? "Uploading receipt..."
                                                                : "Upload screenshot / PDF receipt (Max 10MB)"}
                                                        </span>
                                                        <input
                                                            type="file"
                                                            accept="image/*,application/pdf,.pdf"
                                                            onChange={handleProofUpload}
                                                            className="sr-only"
                                                            disabled={uploadingProof}
                                                        />
                                                    </label>
                                                )}
                                            </div>
                                            <div>
                                                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                                    Notes (Optional)
                                                </label>
                                                <textarea
                                                    rows={2}
                                                    data-lenis-prevent
                                                    value={notes}
                                                    onChange={(e) => setNotes(e.target.value)}
                                                    placeholder="Any note for billing team..."
                                                    className="w-full rounded-lg border border-[#061827]/20 px-3.5 py-2.5 text-sm"
                                                />
                                            </div>
                                        </>
                                    ) : (
                                        <p className="text-sm text-[#68727a]">
                                            The Free Basic plan activates immediately — includes
                                            up to 3 active listings and direct buyer messaging!
                                        </p>
                                    )}

                                    {error && (
                                        <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                                            {error}
                                        </p>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={busy || uploadingProof}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c3a77a] px-5 py-3 text-sm font-bold text-[#061827] hover:bg-[#d8c09a] disabled:opacity-60"
                                    >
                                        {busy && <Loader2 size={16} className="animate-spin" />}
                                        {selected.pricePkr === 0
                                            ? "Activate Free Basic"
                                            : "Submit Upgrade Request"}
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
