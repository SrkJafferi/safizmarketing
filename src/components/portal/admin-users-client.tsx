"use client";

import { useState, type FormEvent } from "react";
import { Edit3, Loader2, Save, Search, ShieldCheck, X } from "lucide-react";
import type { ProfileRow } from "@/types/database";

export function AdminUsersClient({ initialUsers }: { initialUsers: ProfileRow[] }) {
    const [users, setUsers] = useState(initialUsers);
    const [query, setQuery] = useState("");
    const [editing, setEditing] = useState<ProfileRow | null>(null);
    const [assignPkg, setAssignPkg] = useState<"" | "basic" | "pro" | "business">("");
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState<string | null>(null);

    const filtered = users.filter((u) => {
        if (!query.trim()) return true;
        const q = query.toLowerCase();
        return `${u.full_name} ${u.email} ${u.company_name || ""} ${u.role}`.toLowerCase().includes(q);
    });

    async function handleSaveUser(e: FormEvent) {
        e.preventDefault();
        if (!editing) return;
        setSaving(true);
        setMsg(null);
        const res = await fetch(`/api/admin/users/${editing.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                full_name: editing.full_name,
                phone: editing.phone,
                company_name: editing.company_name,
                bio: editing.bio,
                role: editing.role,
                is_verified: editing.is_verified,
                ...(assignPkg ? { assign_package_id: assignPkg } : {}),
            }),
        });
        const json = await res.json();
        setSaving(false);
        if (res.ok && json.profile) {
            setUsers((prev) =>
                prev.map((u) => (u.id === editing.id ? (json.profile as ProfileRow) : u)),
            );
            setEditing(null);
            setAssignPkg("");
            setMsg("User profile updated successfully!");
        }
    }

    return (
        <div className="space-y-4">
            {msg && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                    {msg}
                </div>
            )}

            <div className="rounded-2xl border border-[#061827]/10 bg-white p-4">
                <div className="relative max-w-md">
                    <Search
                        size={15}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#68727a]"
                    />
                    <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search users by name, email, company, role..."
                        className="w-full rounded-xl border border-[#061827]/15 bg-[#f8f6f1] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#c3a77a] focus:bg-white"
                    />
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#061827]/10 bg-white">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-[#f8f6f1] uppercase tracking-wider text-[#68727a]">
                            <tr>
                                <th className="px-5 py-3.5">User</th>
                                <th className="px-4 py-3.5">Phone</th>
                                <th className="px-4 py-3.5">Company</th>
                                <th className="px-4 py-3.5">Role</th>
                                <th className="px-4 py-3.5">Verified</th>
                                <th className="px-5 py-3.5 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#061827]/8">
                            {filtered.map((u) => (
                                <tr key={u.id} className="hover:bg-[#f8f6f1]/60">
                                    <td className="px-5 py-3.5">
                                        <strong className="block text-[#061827]">{u.full_name}</strong>
                                        <span className="text-[#68727a]">{u.email}</span>
                                    </td>
                                    <td className="px-4 py-3.5 text-[#68727a]">{u.phone || "—"}</td>
                                    <td className="px-4 py-3.5 text-[#68727a]">
                                        {u.company_name || "—"}
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                                                u.role === "admin"
                                                    ? "bg-[#061827] text-[#d8c09a]"
                                                    : u.role === "seller"
                                                      ? "bg-[#c3a77a]/25 text-[#8b7654]"
                                                      : "bg-gray-100 text-gray-700"
                                            }`}
                                        >
                                            {u.role}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3.5">
                                        {u.is_verified ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                                                <ShieldCheck size={12} /> Verified
                                            </span>
                                        ) : (
                                            <span className="text-[#91a0aa]">Unverified</span>
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5 text-right">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditing({ ...u });
                                                setAssignPkg("");
                                            }}
                                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#061827]/15 px-3 py-1.5 text-xs font-semibold hover:bg-[#061827] hover:text-white"
                                        >
                                            <Edit3 size={12} /> Edit
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {editing && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-[#061827]/75 p-4 backdrop-blur-sm"
                    role="dialog"
                    aria-modal="true"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setEditing(null);
                    }}
                >
                    <div className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between bg-[#061827] px-6 py-4 text-[#f8f6f1]">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-[#d8c09a]">
                                    Edit User Profile
                                </p>
                                <h3 className="text-base font-semibold">{editing.email}</h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setEditing(null)}
                                className="rounded-lg p-1.5 text-white/75 hover:bg-white/10"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveUser} className="space-y-4 overflow-y-auto p-6">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Full Name
                                    </label>
                                    <input
                                        required
                                        value={editing.full_name}
                                        onChange={(e) =>
                                            setEditing({ ...editing, full_name: e.target.value })
                                        }
                                        className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Phone
                                    </label>
                                    <input
                                        value={editing.phone || ""}
                                        onChange={(e) =>
                                            setEditing({ ...editing, phone: e.target.value })
                                        }
                                        className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Role
                                    </label>
                                    <select
                                        value={editing.role}
                                        onChange={(e) =>
                                            setEditing({
                                                ...editing,
                                                role: e.target.value as ProfileRow["role"],
                                            })
                                        }
                                        className="w-full rounded-xl border border-[#061827]/20 bg-white px-3.5 py-2 text-sm"
                                    >
                                        <option value="buyer">Buyer</option>
                                        <option value="seller">Seller</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Company / Agency Name
                                    </label>
                                    <input
                                        value={editing.company_name || ""}
                                        onChange={(e) =>
                                            setEditing({ ...editing, company_name: e.target.value })
                                        }
                                        className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2 text-sm"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Assign Active Package (Optional)
                                    </label>
                                    <select
                                        value={assignPkg}
                                        onChange={(e) =>
                                            setAssignPkg(
                                                e.target.value as "" | "basic" | "pro" | "business",
                                            )
                                        }
                                        className="w-full rounded-xl border border-[#061827]/20 bg-white px-3.5 py-2 text-sm"
                                    >
                                        <option value="">Keep current package unchanged</option>
                                        <option value="basic">Free Basic (Rs 0)</option>
                                        <option value="pro">Pro (Rs 1,000/month — 30 days)</option>
                                        <option value="business">
                                            Business (Rs 1,500/month — 30 days)
                                        </option>
                                    </select>
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Bio / Notes
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={editing.bio || ""}
                                        onChange={(e) =>
                                            setEditing({ ...editing, bio: e.target.value })
                                        }
                                        className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2 text-sm"
                                    />
                                </div>
                                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#061827]/12 bg-[#f8f6f1] px-3.5 py-2.5 text-sm font-semibold sm:col-span-2">
                                    <input
                                        type="checkbox"
                                        checked={editing.is_verified}
                                        onChange={(e) =>
                                            setEditing({ ...editing, is_verified: e.target.checked })
                                        }
                                        className="accent-[#061827]"
                                    />
                                    <span>Verified Account Badge</span>
                                </label>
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
                                    Save User
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
