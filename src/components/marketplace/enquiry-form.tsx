"use client";
import { useState } from "react";
import { CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/whatsapp";

export function EnquiryForm({
    onboarding = false,
    defaultProperty = "",
}: {
    onboarding?: boolean;
    defaultProperty?: string;
}) {
    const [messageLink, setMessageLink] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setSaving(true);
        setError(null);
        setSaved(false);

        const form = event.currentTarget;
        const values = new FormData(form);
        const value = (key: string) => String(values.get(key) ?? "").trim();

        const message = [
            onboarding
                ? "Hello SAFIZ MARKETING, I would like to list my property/project on SAFIZ MARKETING."
                : "Hello SAFIZ MARKETING, I would like help with a property enquiry.",
            `Name: ${value("name")}`,
            `Phone: ${value("phone")}`,
            onboarding ? `I am a: ${value("role")}` : null,
            `Property / project: ${value("property")}`,
            `Location: ${value("location")}`,
            value("message"),
        ]
            .filter(Boolean)
            .join("\n");

        const href = whatsappLink(message);
        setMessageLink(href);

        try {
            const res = await fetch("/api/inquiries", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    type: onboarding ? "listing_enquiry" : "contact",
                    name: value("name"),
                    phone: value("phone"),
                    property_type: value("property"),
                    city: value("location"),
                    message: value("message") || message,
                    metadata: onboarding ? { role: value("role") } : {},
                }),
            });
            if (!res.ok) {
                const json = await res.json().catch(() => ({}));
                setError(json.error || "Could not submit your enquiry. Please use WhatsApp below.");
            } else {
                setSaved(true);
                form.reset();
            }
        } catch {
            setError("Network issue saving enquiry. You can still send it on WhatsApp below.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <form className="enquiry-form" onSubmit={submit}>
            <h2>
                {onboarding ? "Start a listing enquiry." : "Tell us what you have in mind."}
            </h2>
            <div className="enquiry-fields">
                <label>
                    Your name *
                    <input required name="name" autoComplete="name" maxLength={100} />
                </label>
                <label>
                    Phone number *
                    <input required name="phone" type="tel" autoComplete="tel" maxLength={40} />
                </label>
                {onboarding && (
                    <label className="full-field">
                        You are a *
                        <select name="role" required defaultValue="">
                            <option disabled value="">
                                Choose your role
                            </option>
                            <option>Property owner</option>
                            <option>Developer</option>
                            <option>Authorised representative</option>
                        </select>
                    </label>
                )}
                <label>
                    Property / project{onboarding ? " *" : ""}
                    <input
                        required={onboarding}
                        name="property"
                        defaultValue={defaultProperty}
                        maxLength={150}
                    />
                </label>
                <label>
                    Location
                    <input name="location" maxLength={150} />
                </label>
                <label className="full-field">
                    Message
                    <textarea name="message" maxLength={2000} />
                </label>
            </div>
            {error && <p className="mt-3 text-xs font-medium text-red-600">{error}</p>}
            <button className="market-button" type="submit" disabled={saving}>
                {saving ? <Loader2 size={17} className="animate-spin" /> : <MessageCircle size={17} />}
                {saving ? "Sending..." : "Send Enquiry"}
            </button>
            <p>
                Your enquiry is saved directly to our team inbox and you can also continue instantly
                on WhatsApp.
            </p>
            {saved && messageLink && (
                <p className="form-status flex flex-wrap items-center gap-2" role="status">
                    <CheckCircle2 size={16} className="text-emerald-600" />
                    <span>Enquiry received! Our team will contact you shortly.</span>
                    <a href={messageLink} target="_blank" rel="noopener noreferrer" className="underline font-semibold">
                        Also chat on WhatsApp →
                    </a>
                </p>
            )}
        </form>
    );
}
