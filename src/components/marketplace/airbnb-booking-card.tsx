"use client";

import { useMemo, useState, type FormEvent } from "react";
import { CalendarDays, CheckCircle2, Loader2, MessageCircle, Users } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";

export function AirbnbBookingCard({
    propertyId,
    title,
    nightlyRate,
    cleaningFee = 0,
    maxGuests = 4,
    minNights = 1,
    checkinTime,
    checkoutTime,
}: {
    propertyId: string;
    title: string;
    nightlyRate: number;
    cleaningFee?: number;
    maxGuests?: number;
    minNights?: number;
    checkinTime?: string;
    checkoutTime?: string;
}) {
    const today = new Date().toISOString().split("T")[0];
    const [checkIn, setCheckIn] = useState("");
    const [checkOut, setCheckOut] = useState("");
    const [guests, setGuests] = useState(Math.min(2, Math.max(1, maxGuests)));
    const [guestName, setGuestName] = useState("");
    const [guestPhone, setGuestPhone] = useState("");
    const [guestEmail, setGuestEmail] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const nights = useMemo(() => {
        if (!checkIn || !checkOut) return 0;
        const diff =
            (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24);
        return diff > 0 ? Math.round(diff) : 0;
    }, [checkIn, checkOut]);

    const staySubtotal = nights * nightlyRate;
    const estimatedTotal = nights > 0 ? staySubtotal + cleaningFee : 0;

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError(null);
        if (!checkIn || !checkOut || nights <= 0) {
            setError("Please select valid check-in and check-out dates.");
            return;
        }
        if (nights < minNights) {
            setError(`Minimum stay is ${minNights} ${minNights === 1 ? "night" : "nights"}.`);
            return;
        }

        setSubmitting(true);
        try {
            const summary = `Airbnb Booking Request: ${title} | ${checkIn} → ${checkOut} (${nights} nights, ${guests} guests) | Estimated Total: PKR ${formatNumber(estimatedTotal)}`;
            const res = await fetch("/api/inquiries", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    type: "property_enquiry",
                    name: guestName.trim(),
                    email: guestPhone.trim() ? guestEmail.trim() : guestEmail.trim(),
                    phone: guestPhone.trim(),
                    property_type: "Airbnb / Short-Term Rent",
                    message: summary,
                    metadata: {
                        property_id: propertyId,
                        check_in: checkIn,
                        check_out: checkOut,
                        nights,
                        guests,
                        nightly_rate: nightlyRate,
                        cleaning_fee: cleaningFee,
                        estimated_total: estimatedTotal,
                    },
                }),
            });
            if (!res.ok) {
                const json = await res.json().catch(() => ({}));
                setError(json.error || "Could not submit booking request.");
                return;
            }
            setSubmitted(true);
        } catch {
            setError("Network error. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    const waText = `Hello SAFIZ MARKETING, I would like to book "${title}" from ${checkIn || "[check-in]"} to ${checkOut || "[check-out]"} for ${guests} guest(s). Estimated total: PKR ${formatNumber(estimatedTotal || nightlyRate)}.`;

    return (
        <section className="rounded-2xl border border-[#c3a77a]/45 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#061827]/10 pb-4">
                <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8b7654]">
                        Short-Term Booking Request
                    </p>
                    <h2 className="mt-1 text-xl font-semibold text-[#061827]">
                        PKR {formatNumber(nightlyRate)}{" "}
                        <span className="text-sm font-normal text-[#68727a]">/ night</span>
                    </h2>
                </div>
                {(checkinTime || checkoutTime) && (
                    <p className="text-xs text-[#68727a]">
                        {checkinTime ? `Check-in: ${checkinTime}` : ""}
                        {checkinTime && checkoutTime ? " · " : ""}
                        {checkoutTime ? `Check-out: ${checkoutTime}` : ""}
                    </p>
                )}
            </div>

            {submitted ? (
                <div className="py-6 text-center">
                    <CheckCircle2 size={44} className="mx-auto text-emerald-600" />
                    <h3 className="mt-3 text-lg font-semibold text-[#061827]">
                        Booking Request Sent!
                    </h3>
                    <p className="mx-auto mt-1 max-w-md text-sm text-[#68727a]">
                        Your request for <strong>{nights} nights</strong> ({checkIn} → {checkOut}) has
                        been sent to our team. We will confirm availability shortly.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                        <a
                            href={whatsappLink(waText)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#1DA851] px-4 py-2.5 text-xs font-bold text-white"
                        >
                            <MessageCircle size={15} /> Confirm on WhatsApp
                        </a>
                        <button
                            type="button"
                            onClick={() => setSubmitted(false)}
                            className="rounded-xl border border-[#061827]/20 px-4 py-2.5 text-xs font-semibold"
                        >
                            Modify Dates
                        </button>
                    </div>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    <div className="grid gap-3 sm:grid-cols-3">
                        <label className="block">
                            <span className="mb-1 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#68727a]">
                                <CalendarDays size={12} /> Check-in
                            </span>
                            <input
                                required
                                type="date"
                                min={today}
                                value={checkIn}
                                onChange={(e) => setCheckIn(e.target.value)}
                                className="w-full rounded-xl border border-[#061827]/20 px-3 py-2 text-sm outline-none focus:border-[#c3a77a]"
                            />
                        </label>
                        <label className="block">
                            <span className="mb-1 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#68727a]">
                                <CalendarDays size={12} /> Check-out
                            </span>
                            <input
                                required
                                type="date"
                                min={checkIn || today}
                                value={checkOut}
                                onChange={(e) => setCheckOut(e.target.value)}
                                className="w-full rounded-xl border border-[#061827]/20 px-3 py-2 text-sm outline-none focus:border-[#c3a77a]"
                            />
                        </label>
                        <label className="block">
                            <span className="mb-1 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#68727a]">
                                <Users size={12} /> Guests (max {maxGuests})
                            </span>
                            <select
                                value={guests}
                                onChange={(e) => setGuests(Number(e.target.value))}
                                className="w-full rounded-xl border border-[#061827]/20 bg-white px-3 py-2 text-sm outline-none focus:border-[#c3a77a]"
                            >
                                {Array.from({ length: Math.max(1, maxGuests) }, (_, i) => i + 1).map(
                                    (n) => (
                                        <option key={n} value={n}>
                                            {n} {n === 1 ? "Guest" : "Guests"}
                                        </option>
                                    ),
                                )}
                            </select>
                        </label>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                        <input
                            required
                            type="text"
                            value={guestName}
                            onChange={(e) => setGuestName(e.target.value)}
                            placeholder="Your full name *"
                            className="w-full rounded-xl border border-[#061827]/20 px-3 py-2 text-sm outline-none focus:border-[#c3a77a]"
                        />
                        <input
                            required
                            type="tel"
                            value={guestPhone}
                            onChange={(e) => setGuestPhone(e.target.value)}
                            placeholder="Phone / WhatsApp *"
                            className="w-full rounded-xl border border-[#061827]/20 px-3 py-2 text-sm outline-none focus:border-[#c3a77a]"
                        />
                        <input
                            type="email"
                            value={guestEmail}
                            onChange={(e) => setGuestEmail(e.target.value)}
                            placeholder="Email (optional)"
                            className="w-full rounded-xl border border-[#061827]/20 px-3 py-2 text-sm outline-none focus:border-[#c3a77a]"
                        />
                    </div>

                    {nights > 0 && (
                        <div className="rounded-xl border border-[#c3a77a]/35 bg-[#f8f6f1] p-3.5 text-sm">
                            <div className="flex justify-between text-[#2c3a45]">
                                <span>
                                    PKR {formatNumber(nightlyRate)} × {nights}{" "}
                                    {nights === 1 ? "night" : "nights"}
                                </span>
                                <span>PKR {formatNumber(staySubtotal)}</span>
                            </div>
                            {cleaningFee > 0 && (
                                <div className="mt-1 flex justify-between text-[#2c3a45]">
                                    <span>Cleaning fee</span>
                                    <span>PKR {formatNumber(cleaningFee)}</span>
                                </div>
                            )}
                            <div className="mt-2 flex justify-between border-t border-[#061827]/10 pt-2 font-bold text-[#061827]">
                                <span>Estimated Total</span>
                                <span>PKR {formatNumber(estimatedTotal)}</span>
                            </div>
                        </div>
                    )}

                    {error && (
                        <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                            {error}
                        </p>
                    )}

                    <div className="flex flex-wrap gap-2.5">
                        <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#061827] px-5 py-3 text-sm font-bold text-[#f8f6f1] hover:bg-[#0e2d47] disabled:opacity-60"
                        >
                            {submitting && <Loader2 size={16} className="animate-spin" />}
                            Request Booking
                        </button>
                        <a
                            href={whatsappLink(waText)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#061827]/20 px-4 py-3 text-sm font-semibold text-[#061827] hover:bg-[#f8f6f1]"
                        >
                            <MessageCircle size={16} className="text-[#1DA851]" />
                            WhatsApp
                        </a>
                    </div>
                </form>
            )}
        </section>
    );
}
