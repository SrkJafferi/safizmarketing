"use client";

import { useState } from "react";
import Link from "next/link";
import {
    CheckCircle2,
    Edit3,
    ExternalLink,
    Eye,
    PlusCircle,
    Search,
    Star,
    Trash2,
    XCircle,
} from "lucide-react";
import { formatNumber } from "@/lib/format";
import type { PropertyRow } from "@/types/database";

const STATUS_BADGE: Record<string, string> = {
    published: "bg-emerald-50 text-emerald-700",
    pending: "bg-amber-50 text-amber-800",
    rejected: "bg-red-50 text-red-700",
    draft: "bg-gray-100 text-gray-700",
    archived: "bg-gray-100 text-gray-500",
};

export function PropertiesTableClient({
    initialProperties,
    editBasePath,
    newPath,
    showFeaturedToggle = false,
    showModeration = false,
}: {
    initialProperties: PropertyRow[];
    editBasePath: string;
    newPath: string;
    showFeaturedToggle?: boolean;
    showModeration?: boolean;
}) {
    const [properties, setProperties] = useState(initialProperties);
    const [query, setQuery] = useState("");
    const [catFilter, setCatFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    const categories = Array.from(new Set(properties.map((p) => p.property_category))).sort();

    const filtered = properties.filter((p) => {
        if (catFilter !== "all" && p.property_category !== catFilter) return false;
        if (statusFilter !== "all" && p.status !== statusFilter) return false;
        if (!query.trim()) return true;
        const q = query.toLowerCase();
        return `${p.title} ${p.unit_number} ${p.city} ${p.area} ${p.property_category} ${p.project_id || ""}`
            .toLowerCase()
            .includes(q);
    });

    async function toggleFeatured(prop: PropertyRow) {
        const res = await fetch(`/api/properties/${prop.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ featured: !prop.featured }),
        });
        if (res.ok) {
            const json = await res.json();
            setProperties((prev) =>
                prev.map((p) => (p.id === prop.id ? (json.property as PropertyRow) : p)),
            );
        }
    }

    async function updateStatus(prop: PropertyRow, nextStatus: "published" | "rejected") {
        let reason: string | undefined;
        if (nextStatus === "rejected") {
            const entered = window.prompt(
                `Optional reason for rejecting "${prop.title || prop.unit_number}" (sent to seller by email):`,
                "",
            );
            if (entered === null) return;
            reason = entered.trim() || undefined;
        }
        const res = await fetch(`/api/properties/${prop.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                status: nextStatus,
                ...(reason ? { rejection_reason: reason } : {}),
            }),
        });
        if (res.ok) {
            const json = await res.json();
            setProperties((prev) =>
                prev.map((p) => (p.id === prop.id ? (json.property as PropertyRow) : p)),
            );
        }
    }

    async function handleDelete(id: string) {
        if (!confirm("Are you sure you want to delete this property permanently?")) return;
        const res = await fetch(`/api/properties/${id}`, { method: "DELETE" });
        if (res.ok) setProperties((prev) => prev.filter((p) => p.id !== id));
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#061827]/10 bg-white p-4">
                <div className="flex flex-1 flex-wrap items-center gap-3">
                    <div className="relative min-w-[220px] max-w-md flex-1">
                        <Search
                            size={15}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#68727a]"
                        />
                        <input
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search by title, unit, city, project..."
                            className="w-full rounded-xl border border-[#061827]/15 bg-[#f8f6f1] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#c3a77a] focus:bg-white"
                        />
                    </div>
                    <select
                        value={catFilter}
                        onChange={(e) => setCatFilter(e.target.value)}
                        className="rounded-xl border border-[#061827]/15 bg-white px-3 py-2 text-sm capitalize outline-none focus:border-[#c3a77a]"
                    >
                        <option value="all">All Categories</option>
                        {categories.map((c) => (
                            <option key={c} value={c} className="capitalize">
                                {c}
                            </option>
                        ))}
                    </select>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="rounded-xl border border-[#061827]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#c3a77a]"
                    >
                        <option value="all">All Statuses</option>
                        <option value="published">Published</option>
                        <option value="pending">Pending Review</option>
                        <option value="rejected">Rejected</option>
                        <option value="draft">Draft</option>
                    </select>
                </div>
                <Link
                    href={newPath}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#c3a77a] px-4 py-2.5 text-xs font-bold text-[#061827] hover:bg-[#d8c09a]"
                >
                    <PlusCircle size={15} /> Add Property
                </Link>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#061827]/10 bg-white">
                {filtered.length === 0 ? (
                    <div className="px-6 py-16 text-center text-sm text-[#68727a]">
                        No properties match your search.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-[#f8f6f1] uppercase tracking-wider text-[#68727a]">
                                <tr>
                                    <th className="px-5 py-3.5">Property / Unit</th>
                                    <th className="px-4 py-3.5">Category</th>
                                    <th className="px-4 py-3.5">Location</th>
                                    <th className="px-4 py-3.5">Price</th>
                                    <th className="px-4 py-3.5">Views</th>
                                    <th className="px-4 py-3.5">Status</th>
                                    {showFeaturedToggle && <th className="px-4 py-3.5">Featured</th>}
                                    <th className="px-5 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#061827]/8">
                                {filtered.map((p) => (
                                    <tr key={p.id} className="hover:bg-[#f8f6f1]/60">
                                        <td className="px-5 py-3.5 font-semibold text-[#061827]">
                                            <Link href={`${editBasePath}/${p.id}`} className="hover:text-[#8b7654]">
                                                {p.title || p.unit_number}
                                            </Link>
                                            <div className="text-[10px] font-normal text-[#68727a]">
                                                {p.project_id || "Standalone"}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3.5 capitalize text-[#68727a]">
                                            {p.property_category}
                                        </td>
                                        <td className="px-4 py-3.5 text-[#68727a]">
                                            {p.area}, {p.city}
                                        </td>
                                        <td className="px-4 py-3.5 font-semibold text-[#061827]">
                                            Rs {formatNumber(Number(p.price || 0))}
                                        </td>
                                        <td className="px-4 py-3.5 font-medium text-[#68727a]">
                                            <span className="inline-flex items-center gap-1">
                                                <Eye size={12} /> {Number(p.views_count || 0)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${STATUS_BADGE[p.status] ?? "bg-gray-100 text-gray-700"}`}
                                            >
                                                {p.status}
                                            </span>
                                        </td>
                                        {showFeaturedToggle && (
                                            <td className="px-4 py-3.5">
                                                <button
                                                    type="button"
                                                    onClick={() => toggleFeatured(p)}
                                                    className={`rounded-lg p-1.5 transition ${
                                                        p.featured
                                                            ? "bg-[#c3a77a]/25 text-[#8b7654]"
                                                            : "text-[#91a0aa] hover:bg-gray-100"
                                                    }`}
                                                    title={p.featured ? "Remove featured" : "Mark as featured"}
                                                >
                                                    <Star size={14} fill={p.featured ? "currentColor" : "none"} />
                                                </button>
                                            </td>
                                        )}
                                        <td className="px-5 py-3.5 text-right">
                                            <div className="inline-flex items-center gap-1">
                                                {showModeration && p.status !== "published" && (
                                                    <button
                                                        type="button"
                                                        onClick={() => updateStatus(p, "published")}
                                                        className="rounded-lg border border-emerald-200 p-1.5 text-emerald-700 hover:bg-emerald-50"
                                                        title="Approve & publish"
                                                    >
                                                        <CheckCircle2 size={13} />
                                                    </button>
                                                )}
                                                {showModeration && p.status !== "rejected" && (
                                                    <button
                                                        type="button"
                                                        onClick={() => updateStatus(p, "rejected")}
                                                        className="rounded-lg border border-amber-200 p-1.5 text-amber-700 hover:bg-amber-50"
                                                        title="Reject listing"
                                                    >
                                                        <XCircle size={13} />
                                                    </button>
                                                )}
                                                <Link
                                                    href={`/properties/${p.slug}`}
                                                    target="_blank"
                                                    className="rounded-lg border border-[#061827]/15 p-1.5 hover:bg-[#ebe7df]"
                                                    title="View live"
                                                >
                                                    <ExternalLink size={13} />
                                                </Link>
                                                <Link
                                                    href={`${editBasePath}/${p.id}`}
                                                    className="rounded-lg border border-[#061827]/15 p-1.5 hover:bg-[#ebe7df]"
                                                    title="Edit"
                                                >
                                                    <Edit3 size={13} />
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(p.id)}
                                                    className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
