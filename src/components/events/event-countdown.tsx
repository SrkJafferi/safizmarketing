"use client";

import { useEffect, useState } from "react";
import styles from "./event-countdown.module.css";

type TimeLeft = { days: number; hours: number; minutes: number; seconds: number };
type Phase = "pending" | "upcoming" | "live" | "concluded";

function getTimeLeft(startDate: string, endDate: string): { phase: Phase; left: TimeLeft } {
    const now = Date.now();
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    if (now >= end) return { phase: "concluded", left: { days: 0, hours: 0, minutes: 0, seconds: 0 } };
    if (now >= start) return { phase: "live", left: { days: 0, hours: 0, minutes: 0, seconds: 0 } };
    const total = Math.max(0, start - now);
    return {
        phase: "upcoming",
        left: {
            days: Math.floor(total / 86400000),
            hours: Math.floor((total / 3600000) % 24),
            minutes: Math.floor((total / 60000) % 60),
            seconds: Math.floor((total / 1000) % 60),
        },
    };
}

const pad = (value: number) => String(value).padStart(2, "0");

export function EventCountdown({
    startDate,
    endDate,
    variant = "dark",
    label = "Begins in",
}: {
    startDate: string;
    endDate: string;
    variant?: "dark" | "light" | "compact";
    label?: string;
}) {
    const [state, setState] = useState<{ phase: Phase; left: TimeLeft }>({
        phase: "pending",
        left: { days: 0, hours: 0, minutes: 0, seconds: 0 },
    });

    useEffect(() => {
        const tick = () => setState(getTimeLeft(startDate, endDate));
        tick();
        const timer = window.setInterval(tick, 1000);
        return () => window.clearInterval(timer);
    }, [startDate, endDate]);

    const units = [
        { value: state.left.days, label: "Days" },
        { value: state.left.hours, label: "Hours" },
        { value: state.left.minutes, label: "Minutes" },
        { value: state.left.seconds, label: "Seconds" },
    ];

    if (variant === "compact") {
        if (state.phase === "concluded") {
            return <span className={`${styles.compact} ${styles.compactDone}`}>Event concluded</span>;
        }
        if (state.phase === "live") {
            return <span className={`${styles.compact} ${styles.compactLive}`}>Happening now</span>;
        }
        return (
            <span className={styles.compact} aria-label="Time remaining until the ceremony">
                <span className={styles.compactLabel}>{label}</span>
                {state.phase === "pending" ? (
                    <span className={styles.compactValue}>--d --h --m --s</span>
                ) : (
                    <span className={styles.compactValue}>
                        {state.left.days}d {pad(state.left.hours)}h {pad(state.left.minutes)}m {pad(state.left.seconds)}s
                    </span>
                )}
            </span>
        );
    }

    if (state.phase === "concluded") {
        return (
            <div className={`${styles.wrap} ${variant === "light" ? styles.light : ""}`}>
                <p className={styles.caption}>This event has concluded</p>
            </div>
        );
    }

    return (
        <div className={`${styles.wrap} ${variant === "light" ? styles.light : ""}`}>
            <p className={styles.caption}>
                {state.phase === "live" ? "Happening now" : label}
            </p>
            <div className={styles.units} role="timer" aria-label="Countdown to the groundbreaking ceremony">
                {units.map((unit) => (
                    <div className={styles.unit} key={unit.label}>
                        <strong>{state.phase === "pending" ? "--" : pad(unit.value)}</strong>
                        <span>{unit.label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
