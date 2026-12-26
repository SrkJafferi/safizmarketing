import Image from "next/image";
import Link from "next/link";
import {
    ArrowRight,
    ArrowUpRight,
    CalendarDays,
    CalendarPlus,
    Clock,
    MapPin,
    Phone,
    Sparkles,
    UserRound,
} from "lucide-react";
import type { DeveloperEvent } from "@/data/events";
import { eventDirectionsUrl, getEventPhase } from "@/data/events";
import { EventCountdown } from "./event-countdown";
import styles from "./event-spotlight.module.css";

export function EventSpotlight({
    event,
    context = "home",
}: {
    event: DeveloperEvent;
    context?: "home" | "developer";
}) {
    const phase = getEventPhase(event);
    const isConcluded = phase === "concluded";
    const badge =
        phase === "upcoming"
            ? "Upcoming Event"
            : phase === "live"
              ? "Happening Now"
              : "Event Concluded";

    return (
        <div className={`${styles.spotlight} ${context === "developer" ? styles.embedded : ""}`}>
            <div className={styles.glow} aria-hidden="true" />
            <div className={styles.posterColumn}>
                <Link
                    href={`/events/${event.slug}`}
                    className={styles.poster}
                    aria-label={`View invitation for ${event.title}`}
                >
                    <Image
                        src={event.poster.src}
                        alt={event.poster.alt}
                        fill
                        sizes="(min-width: 980px) 340px, 80vw"
                        className={styles.posterImage}
                    />
                    <span className={styles.posterTag}>
                        <Sparkles size={13} /> Official Invitation
                    </span>
                </Link>
                <div className={styles.posterCaption}>
                    <span>{event.dateLabel}</span>
                    <strong>{event.timeLabel} PKT</strong>
                </div>
            </div>

            <div className={styles.content}>
                <p className={styles.badge}>
                    <span className={styles.badgeDot} aria-hidden="true" />
                    {badge} · {event.dateLabel}
                </p>
                <p className={styles.eyebrow}>You are cordially invited</p>
                <h2 className={styles.title}>
                    Groundbreaking <em>Ceremony</em>
                </h2>
                <p className={styles.subtitle}>
                    of {event.projectName} <span>·</span> Top City 1, Islamabad
                </p>
                <p className={styles.summary}>{event.summary}</p>

                <dl className={styles.meta}>
                    <div>
                        <CalendarDays size={17} aria-hidden="true" />
                        <div>
                            <dt>Date</dt>
                            <dd>{event.dateLabel}</dd>
                        </div>
                    </div>
                    <div>
                        <Clock size={17} aria-hidden="true" />
                        <div>
                            <dt>Time</dt>
                            <dd>{event.timeLabel} PKT</dd>
                        </div>
                    </div>
                    <div>
                        <MapPin size={17} aria-hidden="true" />
                        <div>
                            <dt>Venue</dt>
                            <dd>{event.address}</dd>
                        </div>
                    </div>
                    {event.chiefGuest && (
                        <div>
                            <UserRound size={17} aria-hidden="true" />
                            <div>
                                <dt>Chief Guest</dt>
                                <dd>
                                    {event.chiefGuest.name}
                                    <small>{event.chiefGuest.role}</small>
                                </dd>
                            </div>
                        </div>
                    )}
                </dl>

                <div className={styles.countdownRow}>
                    <EventCountdown startDate={event.startDate} endDate={event.endDate} />
                </div>

                <div className={styles.actions}>
                    <Link className={styles.goldButton} href={`/events/${event.slug}`}>
                        {isConcluded ? "View Event Details" : "View Invitation"} <ArrowRight size={15} />
                    </Link>
                    <a
                        className={styles.outlineButton}
                        href={event.calendarFile}
                        download
                    >
                        <CalendarPlus size={15} /> Add to Calendar
                    </a>
                    <a
                        className={styles.textLink}
                        href={eventDirectionsUrl(event)}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Get Directions <ArrowUpRight size={14} />
                    </a>
                </div>

                <div className={styles.foot}>
                    <a href={event.phone.href}>
                        <Phone size={14} aria-hidden="true" /> Invitation enquiries: {event.phone.display}
                    </a>
                    <Link href={`/projects/${event.projectSlug}`}>
                        Explore {event.projectName} <ArrowRight size={13} />
                    </Link>
                </div>
            </div>
        </div>
    );
}
