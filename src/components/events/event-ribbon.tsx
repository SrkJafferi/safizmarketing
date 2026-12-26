import Link from "next/link";
import {
    ArrowRight,
    CalendarDays,
    Clock,
    MapPin,
    PartyPopper,
} from "lucide-react";
import type { DeveloperEvent } from "@/data/events";
import { getEventPhase } from "@/data/events";
import { EventCountdown } from "./event-countdown";
import styles from "./event-ribbon.module.css";

export function EventRibbon({ event }: { event: DeveloperEvent }) {
    const phase = getEventPhase(event);
    const concluded = phase === "concluded";
    return (
        <div className={styles.ribbon} role="region" aria-label={`${event.kind} invitation`}>
            <div className={styles.inner}>
                <div className={styles.lead}>
                    <span className={styles.icon} aria-hidden="true">
                        <PartyPopper size={21} />
                    </span>
                    <div>
                        <p className={styles.eyebrow}>
                            {concluded
                                ? "Event Concluded"
                                : phase === "live"
                                  ? "Happening Now"
                                  : "You are cordially invited"}
                        </p>
                        <p className={styles.title}>
                            Groundbreaking Ceremony <span>·</span> {event.projectName}
                        </p>
                    </div>
                </div>
                <div className={styles.meta}>
                    <span>
                        <CalendarDays size={14} aria-hidden="true" /> {event.dateLabel}
                    </span>
                    <span>
                        <Clock size={14} aria-hidden="true" /> {event.timeLabel} PKT
                    </span>
                    <span>
                        <MapPin size={14} aria-hidden="true" /> {event.address}
                    </span>
                </div>
                <div className={styles.tail}>
                    <EventCountdown
                        startDate={event.startDate}
                        endDate={event.endDate}
                        variant="compact"
                    />
                    <Link href={`/events/${event.slug}`} className={styles.button}>
                        {concluded ? "View Event" : "View Invitation"} <ArrowRight size={14} />
                    </Link>
                </div>
            </div>
        </div>
    );
}
