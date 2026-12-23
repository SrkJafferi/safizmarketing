"use client";

import { useId, useRef, useState } from "react";
import { ArrowRight, Check, CircleCheck, Loader2, Mail } from "lucide-react";
import styles from "./newsletter-card.module.css";

export function NewsletterCard() {
    const emailId = useId();
    const emailRef = useRef<HTMLInputElement>(null);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const email = emailRef.current?.value.trim() || "";
        if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError("Please enter a valid email address.");
            emailRef.current?.focus();
            return;
        }
        setError("");
        setBusy(true);
        try {
            const res = await fetch("/api/inquiries", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    type: "newsletter",
                    email,
                    message: "Newsletter subscription request from homepage.",
                }),
            });
            if (!res.ok) {
                const json = await res.json().catch(() => ({}));
                setError(json.error || "Could not subscribe right now. Please try again.");
                return;
            }
            setSubmitted(true);
        } catch {
            setError("Network error. Please try again.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <aside className={styles.card} aria-labelledby={`${emailId}-heading`}>
            <div className={styles.top}>
                <span className={styles.mailIcon}>
                    <Mail aria-hidden="true" />
                </span>
                <p>Newsletter</p>
            </div>
            <h2 id={`${emailId}-heading`} className={styles.heading}>
                Stay Updated With
                <br />
                <em>New Listings</em>
            </h2>
            <p className={styles.description}>
                Get notified about newly listed properties, Airbnb stays, selected projects and
                market updates from SAFIZ MARKETING.
            </p>
            <ul className={styles.benefits}>
                {["New property listings", "Project updates", "Market insights"].map((text) => (
                    <li key={text}>
                        <Check aria-hidden="true" size={14} />
                        {text}
                    </li>
                ))}
            </ul>
            {submitted ? (
                <div className={styles.success} role="status">
                    <CircleCheck aria-hidden="true" size={26} />
                    <div>
                        <strong>You&apos;re subscribed!</strong>
                        <p>Thank you for joining. We will keep you updated with new listings and projects.</p>
                        <button type="button" onClick={() => setSubmitted(false)}>
                            Subscribe another email
                            <ArrowRight size={14} />
                        </button>
                    </div>
                </div>
            ) : (
                <form onSubmit={handleSubmit} noValidate className={styles.form}>
                    <label htmlFor={emailId}>Email address</label>
                    <div className={styles.inputRow}>
                        <Mail aria-hidden="true" size={18} />
                        <input
                            ref={emailRef}
                            id={emailId}
                            type="email"
                            name="email"
                            autoComplete="email"
                            required
                            maxLength={254}
                            placeholder="Enter your email address"
                            aria-invalid={!!error}
                            aria-describedby={`${emailId}-note${error ? ` ${emailId}-error` : ""}`}
                            onChange={() => {
                                if (error) setError("");
                            }}
                        />
                    </div>
                    {error && (
                        <p id={`${emailId}-error`} className={styles.error} role="alert">
                            {error}
                        </p>
                    )}
                    <button type="submit" disabled={busy} className={styles.subscribe}>
                        {busy ? (
                            <Loader2 aria-hidden="true" size={17} className="animate-spin" />
                        ) : null}
                        {busy ? "Subscribing..." : "Subscribe Now"}
                        <ArrowRight size={18} />
                    </button>
                </form>
            )}
            <p id={`${emailId}-note`} className={styles.note}>
                No spam. Only relevant property updates. Unsubscribe anytime.
            </p>
        </aside>
    );
}
