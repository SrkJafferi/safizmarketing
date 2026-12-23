"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Crown, Edit3, Loader2, Save, X, XCircle } from "lucide-react";
import type { PackageRow } from "@/types/database";

type SubItem = {
    id: string;
    user_id: string;
    package_id: string;
    status: string;
    price_pkr: number;
    payment_method: string;
    payment_reference: string | null;
    payment_notes?: string | null;
    created_at: string;
    profiles?: { full_name?: string; email?: string; company_name?: string | null } | null;
};

export function AdminPackagesClient({
    initialPackages,
    initialSubscriptions,
}: {
    initialPackages: PackageRow[];
    initialSubscriptions: SubItem[];
}) {
    const [packages, setPackages] = useState(initialPackages);
    const [subscriptions, setSubscriptions] = useState(initialSubscriptions);
    const [editing, setEditing] = useState<PackageRow | null>(null);
    const [featuresText, setFeaturesText] = useState("");
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState<string | null>(null);

    function openEdit(pkg: PackageRow) {
        setEditing({ ...pkg });
        setFeaturesText(Array.isArray(pkg.features) ? pkg.features.join("\n") : "");
        setMsg(null);
    }

    async function handleSavePackage(e: FormEvent) {
        e.preventDefault();
        if (!editing) return;
        setSaving(true);
        setMsg(null);
        const features = featuresText
            .split("\n")
            .map((f) => f.trim())
            .filter(Boolean);

        const res = await fetch(`/api/admin/packages/${editing.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: editing.name,
                tagline: editing.tagline,
                price_pkr: Number(editing.price_pkr),
                billing_cycle: editing.billing_cycle,
                max_listings: Number(editing.max_listings),
                featured_listings: Number(editing.featured_listings),
                allow_video: editing.allow_video,
                allow_floor_plans: editing.allow_floor_plans,
                allow_projects: editing.allow_projects,
                priority_support: editing.priority_support,
                is_popular: editing.is_popular,
                features,
            }),
        });
        const json = await res.json();
        setSaving(false);
        if (res.ok && json.package) {
            setPackages((prev) =>
                prev.map((p) => (p.id === editing.id ? (json.package as PackageRow) : p)),
            );
            setEditing(null);
            setMsg("Package updated successfully!");
        }
    }

    async function handleSubAction(subId: string, status: "active" | "cancelled") {
        const res = await fetch(`/api/admin/subscriptions/${subId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status, duration_days: 30 }),
        });
        if (res.ok) {
            setSubscriptions((prev) =>
                prev.map((s) => (s.id === subId ? { ...s, status } : s)),
            );
        }
    }

    return (
        <div className="space-y-8">
            {msg && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                    {msg}
                </div>
            )}

            {/* Editable Packages Grid */}
            <div>
                <h2 className="mb-4 text-lg font-semibold text-[#061827]">
                    Manage Listing Packages
                </h2>
                <div className="grid gap-5 lg:grid-cols-3">
                    {packages.map((pkg) => (
                        <article
                            key={pkg.id}
                            className={`flex flex-col rounded-2xl border p-6 ${
                                pkg.is_popular
                                    ? "border-[#c3a77a] bg-[#061827] text-[#f8f6f1]"
                                    : "border-[#061827]/12 bg-white text-[#061827]"
                            }`}
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#c3a77a]">
                                        <Crown size={12} /> {pkg.id}
                                    </span>
                                    <h3 className="mt-1 text-xl font-semibold">{pkg.name}</h3>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => openEdit(pkg)}
                                    className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                                        pkg.is_popular
                                            ? "bg-[#c3a77a] text-[#061827]"
                                            : "bg-[#061827] text-white"
                                    }`}
                                >
                                    <Edit3 size={12} /> Edit
                                </button>
                            </div>
                            <p className={`mt-2 text-xs ${pkg.is_popular ? "text-white/70" : "text-[#68727a]"}`}>
                                {pkg.tagline}
                            </p>
                            <div className="my-4 border-y border-current/10 py-3">
                                <strong className="text-2xl font-bold">
                                    Rs {pkg.price_pkr.toLocaleString("en-PK")}
                                </strong>
                                <span className="ml-1 text-xs opacity-70">/ {pkg.billing_cycle}</span>
                            </div>
                            <dl className="grid grid-cols-2 gap-2 text-xs">
                                <div>
                                    <dt className="opacity-65">Max Listings</dt>
                                    <dd className="font-semibold">{pkg.max_listings}</dd>
                                </div>
                                <div>
                                    <dt className="opacity-65">Featured</dt>
                                    <dd className="font-semibold">{pkg.featured_listings}</dd>
                                </div>
                                <div>
                                    <dt className="opacity-65">Projects</dt>
                                    <dd className="font-semibold">{pkg.allow_projects ? "Yes" : "No"}</dd>
                                </div>
                                <div>
                                    <dt className="opacity-65">Video / Plans</dt>
                                    <dd className="font-semibold">
                                        {pkg.allow_video ? "Yes" : "No"} / {pkg.allow_floor_plans ? "Yes" : "No"}
                                    </dd>
                                </div>
                            </dl>
                        </article>
                    ))}
                </div>
            </div>

            {/* Subscriptions Table */}
            <div>
                <h2 className="mb-4 text-lg font-semibold text-[#061827]">
                    Subscription Requests & History
                </h2>
                <div className="overflow-hidden rounded-2xl border border-[#061827]/10 bg-white">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-[#f8f6f1] uppercase tracking-wider text-[#68727a]">
                                <tr>
                                    <th className="px-5 py-3.5">User</th>
                                    <th className="px-4 py-3.5">Package</th>
                                    <th className="px-4 py-3.5">Price</th>
                                    <th className="px-4 py-3.5">Method / Ref</th>
                                    <th className="px-4 py-3.5">Status</th>
                                    <th className="px-5 py-3.5 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#061827]/8">
                                {subscriptions.map((s) => (
                                    <tr key={s.id} className="hover:bg-[#f8f6f1]/60">
                                        <td className="px-5 py-3.5">
                                            <strong>{s.profiles?.full_name || "User"}</strong>
                                            <div className="text-[#68727a]">{s.profiles?.email}</div>
                                        </td>
                                        <td className="px-4 py-3.5 font-bold uppercase">{s.package_id}</td>
                                        <td className="px-4 py-3.5">Rs {s.price_pkr.toLocaleString("en-PK")}</td>
                                        <td className="px-4 py-3.5">
                                            <div>{s.payment_method} · {s.payment_reference || "—"}</div>
                                            {s.payment_notes?.match(/https?:\/\/\S+/)?.[0] && (
                                                <a
                                                    href={s.payment_notes.match(/https?:\/\/\S+/)![0]}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="mt-0.5 inline-block text-[10px] font-bold text-[#8b7654] underline"
                                                >
                                                    View Receipt ↗
                                                </a>
                                            )}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                                                    s.status === "active"
                                                        ? "bg-emerald-50 text-emerald-700"
                                                        : s.status === "pending_payment"
                                                          ? "bg-amber-50 text-amber-800"
                                                          : "bg-gray-100 text-gray-600"
                                                }`}
                                            >
                                                {s.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-right">
                                            {s.status === "pending_payment" && (
                                                <div className="inline-flex gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleSubAction(s.id, "active")}
                                                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white"
                                                    >
                                                        <CheckCircle2 size={12} /> Approve
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleSubAction(s.id, "cancelled")}
                                                        className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-[11px] font-bold text-white"
                                                    >
                                                        <XCircle size={12} /> Reject
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Edit Package Modal */}
            {editing && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-[#061827]/75 p-4 backdrop-blur-sm"
                    role="dialog"
                    aria-modal="true"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setEditing(null);
                    }}
                >
                    <div className="flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between bg-[#061827] px-6 py-4 text-[#f8f6f1]">
                            <h3 className="text-lg font-semibold">Edit Package: {editing.name}</h3>
                            <button
                                type="button"
                                onClick={() => setEditing(null)}
                                className="rounded-lg p-1.5 text-white/75 hover:bg-white/10"
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <form onSubmit={handleSavePackage} className="space-y-4 overflow-y-auto p-6">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Package Name
                                    </label>
                                    <input
                                        required
                                        value={editing.name}
                                        onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                                        className="w-full rounded-xl border border-[#061827]/20 px-3 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Price (PKR)
                                    </label>
                                    <input
                                        type="number"
                                        min={0}
                                        value={editing.price_pkr}
                                        onChange={(e) =>
                                            setEditing({ ...editing, price_pkr: Number(e.target.value) })
                                        }
                                        className="w-full rounded-xl border border-[#061827]/20 px-3 py-2 text-sm"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Tagline
                                    </label>
                                    <input
                                        value={editing.tagline}
                                        onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                                        className="w-full rounded-xl border border-[#061827]/20 px-3 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Max Listings
                                    </label>
                                    <input
                                        type="number"
                                        min={1}
                                        value={editing.max_listings}
                                        onChange={(e) =>
                                            setEditing({ ...editing, max_listings: Number(e.target.value) })
                                        }
                                        className="w-full rounded-xl border border-[#061827]/20 px-3 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Featured Listings Limit
                                    </label>
                                    <input
                                        type="number"
                                        min={0}
                                        value={editing.featured_listings}
                                        onChange={(e) =>
                                            setEditing({
                                                ...editing,
                                                featured_listings: Number(e.target.value),
                                            })
                                        }
                                        className="w-full rounded-xl border border-[#061827]/20 px-3 py-2 text-sm"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-2.5 sm:grid-cols-2">
                                {[
                                    { key: "allow_video", label: "Allow Video Tours" },
                                    { key: "allow_floor_plans", label: "Allow Floor Plans" },
                                    { key: "allow_projects", label: "Allow Project Pages" },
                                    { key: "priority_support", label: "Priority Support" },
                                    { key: "is_popular", label: "Mark as Most Popular" },
                                ].map((flag) => (
                                    <label
                                        key={flag.key}
                                        className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#061827]/12 bg-[#f8f6f1] px-3 py-2 text-xs font-semibold"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={Boolean(editing[flag.key as keyof PackageRow])}
                                            onChange={(e) =>
                                                setEditing({
                                                    ...editing,
                                                    [flag.key]: e.target.checked,
                                                })
                                            }
                                            className="accent-[#061827]"
                                        />
                                        <span>{flag.label}</span>
                                    </label>
                                ))}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                    Included Features (one per line)
                                </label>
                                <textarea
                                    rows={6}
                                    value={featuresText}
                                    onChange={(e) => setFeaturesText(e.target.value)}
                                    className="w-full resize-y rounded-xl border border-[#061827]/20 px-3.5 py-2.5 text-sm leading-relaxed"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setEditing(null)}
                                    className="rounded-xl border border-[#061827]/20 px-4 py-2 text-sm font-semibold"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#c3a77a] px-5 py-2 text-sm font-bold text-[#061827]"
                                >
                                    {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                                    Save Package
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
