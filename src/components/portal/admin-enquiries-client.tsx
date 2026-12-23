"use client";

import { useState } from "react";
import { Mail } from "lucide-react";

type InquiryItem = {
    id: string;
    type: string;
    name: string | null;
    email: string | null;
    phone: string | null;
    property_type: string | null;
    city: string | null;
    message: string | null;
    status: string;
    created_at: string;
};

export function AdminEnquiriesClient({ initialInquiries }: { initialInquiries: InquiryItem[] }) {
    const [items, setItems] = useState(initialInquiries);

    async function updateStatus(id: string, status: "new" | "contacted" | "closed") {
        const res = await fetch(`/api/admin/inquiries/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status }),
        });
        if (res.ok) {
            setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
        }
    }

    if (items.length === 0) {
        return (
            <div className="rounded-2xl border border-[#061827]/10 bg-white px-6 py-16 text-center">
                <Mail size={40} className="mx-auto text-[#c3a77a]" />
                <p className="mt-3 text-sm text-[#68727a]">No enquiries or newsletter leads yet.</p>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-[#061827]/10 bg-white">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                    <thead className="bg-[#f8f6f1] uppercase tracking-wider text-[#68727a]">
                        <tr>
                            <th className="px-5 py-3.5">Type</th>
                            <th className="px-4 py-3.5">Contact</th>
                            <th className="px-4 py-3.5">Message</th>
                            <th className="px-4 py-3.5">Date</th>
                            <th className="px-5 py-3.5">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#061827]/8">
                        {items.map((inq) => (
                            <tr key={inq.id} className="hover:bg-[#f8f6f1]/60">
                                <td className="px-5 py-3.5 font-bold uppercase text-[#8b7654]">
                                    {inq.type.replace("_", " ")}
                                </td>
                                <td className="px-4 py-3.5">
                                    <strong className="block text-[#061827]">{inq.name || "—"}</strong>
                                    <span className="text-[#68727a]">
                                        {inq.email || ""} {inq.phone ? `· ${inq.phone}` : ""}
                                    </span>
                                </td>
                                <td className="max-w-md px-4 py-3.5 text-[#2c3a45]">
                                    {inq.message || "—"}
                                </td>
                                <td className="px-4 py-3.5 text-[#68727a]">
                                    {new Date(inq.created_at).toLocaleDateString("en-PK")}
                                </td>
                                <td className="px-5 py-3.5">
                                    <select
                                        value={inq.status}
                                        onChange={(e) =>
                                            updateStatus(
                                                inq.id,
                                                e.target.value as "new" | "contacted" | "closed",
                                            )
                                        }
                                        className="rounded-lg border border-[#061827]/20 bg-white px-2.5 py-1 text-xs font-semibold"
                                    >
                                        <option value="new">New</option>
                                        <option value="contacted">Contacted</option>
                                        <option value="closed">Closed</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
