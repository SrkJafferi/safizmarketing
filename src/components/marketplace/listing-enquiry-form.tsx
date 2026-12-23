"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Loader2, LockKeyhole, MessageCircle } from "lucide-react";
import { HomeSearchField } from "./home-search-field";
import { whatsappLink } from "@/lib/whatsapp";
import styles from "@/app/list-your-property/listing.module.css";

const propertyTypes = [
    { value: "", label: "Select property type" },
    ...[
        "House",
        "Apartment",
        "Airbnb / Short-Term Rent",
        "Luxury Villa",
        "Penthouse",
        "Commercial / Shop / Office",
        "Plots & Land",
        "Projects",
        "Other",
    ].map((value) => ({ value, label: value })),
];

export function ListingEnquiryForm() {
    const [propertyType, setPropertyType] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [messageLink, setMessageLink] = useState("");

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!propertyType) {
            setError("Please select a property type.");
            event.currentTarget.querySelector<HTMLButtonElement>('[role="combobox"]')?.focus();
            return;
        }
        const form = event.currentTarget;
        const fields = new FormData(form);
        const read = (name: string) => String(fields.get(name) ?? "").trim();
        const details = read("message") || "Not provided";

        const href = whatsappLink(
            [
                "Hello SAFIZ MARKETING, I would like to start a property listing enquiry.",
                `Name: ${read("name")}`,
                `Email: ${read("email")}`,
                `Phone: ${read("phone")}`,
                `Property type: ${propertyType}`,
                `Location: ${read("location")}`,
                `Property title: ${read("property")}`,
                `Additional details: ${details}`,
            ].join("\n"),
        );

        setError("");
        setSaving(true);
        setSaved(false);
        setMessageLink(href);

        try {
            const res = await fetch("/api/inquiries", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    type: "listing_enquiry",
                    name: read("name"),
                    email: read("email"),
                    phone: read("phone"),
                    property_type: propertyType,
                    city: read("location"),
                    message: `${read("property")} — ${details}`,
                }),
            });
            if (!res.ok) {
                const json = await res.json().catch(() => ({}));
                setError(json.error || "Could not submit your enquiry right now.");
            } else {
                setSaved(true);
                form.reset();
                setPropertyType("");
            }
        } catch {
            setError("Network issue. You can still send your enquiry on WhatsApp below.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <form
            id="listing-enquiry"
            className={styles.form}
            onSubmit={submit}
            aria-labelledby="listing-form-heading"
        >
            <p className={styles.eyebrow}>List your property</p>
            <h2 id="listing-form-heading">Start a listing enquiry.</h2>
            <p className={styles.formIntro}>
                Fill in the details below and our team will get in touch to publish your listing.
            </p>
            <div className={styles.fields}>
                <label>
                    Your name *
                    <input name="name" autoComplete="name" placeholder="Enter your name" required maxLength={100} />
                </label>
                <label>
                    Your email address *
                    <input name="email" type="email" autoComplete="email" placeholder="Enter your email" required maxLength={160} />
                </label>
                <label className={styles.fullField}>
                    Your phone number *
                    <input name="phone" type="tel" autoComplete="tel" placeholder="e.g. +92 315 1282583" required maxLength={30} />
                </label>
                <HomeSearchField
                    name="type"
                    label="Property type *"
                    className={styles.selectField}
                    options={propertyTypes}
                    value={propertyType}
                    onValueChange={(value) => {
                        setPropertyType(value);
                        setError("");
                    }}
                />
                <label>
                    Location *
                    <input name="location" autoComplete="address-level2" placeholder="Enter location" required maxLength={160} />
                </label>
                <label className={styles.fullField}>
                    Property title *
                    <input name="property" placeholder="e.g. 2 Bed Apartment in Bahria Enclave" required maxLength={200} />
                </label>
                <label className={styles.fullField}>
                    Additional details
                    <textarea name="message" placeholder="Share key details about your property (size, price, features, etc.)." rows={3} maxLength={2000} />
                </label>
            </div>
            {error && (
                <p className={styles.formError} role="alert">
                    {error}
                </p>
            )}
            <button className={styles.sendButton} type="submit" disabled={saving}>
                {saving ? (
                    <Loader2 size={17} className="animate-spin" aria-hidden="true" />
                ) : (
                    <MessageCircle size={17} aria-hidden="true" />
                )}
                {saving ? "Submitting..." : "Send Listing Enquiry"}
                <ArrowRight size={17} aria-hidden="true" />
            </button>
            <p className={styles.formNote}>
                <LockKeyhole size={13} aria-hidden="true" />
                Your enquiry is saved securely to our team portal and optionally continues on WhatsApp.
            </p>
            {saved && messageLink && (
                <p className={styles.formStatus} role="status">
                    <CheckCircle2 size={15} className="mr-1 inline text-emerald-600" />
                    Enquiry submitted! Our team will reach out shortly.{" "}
                    <a href={messageLink} target="_blank" rel="noopener noreferrer">
                        Also open WhatsApp <ArrowRight size={13} aria-hidden="true" />
                    </a>
                </p>
            )}
        </form>
    );
}
