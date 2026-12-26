import Image from "next/image";
import Link from "next/link";
import {
    ArrowRight,
    CalendarDays,
    CalendarX2,
    MapPin,
    MessageCircle,
    Sparkles,
} from "lucide-react";
import {
    events,
    getEventPhase,
    type DeveloperEvent,
} from "@/data/events";
import { EventSpotlight } from "@/components/events/event-spotlight";
import { genericWhatsappLink } from "@/lib/whatsapp";
import { pageMetadata } from "@/lib/seo";
import styles from "@/components/events/events-directory.module.css";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
    title: "Events & Launches",
    description:
        "Discover upcoming developer launches, groundbreaking ceremonies and invitations from Rahat Associates, listed through SAFIZ MARKETING.",
    path: "/events",
});

function isUpcoming(event: DeveloperEvent) {
    return getEventPhase(event) !== "concluded";
}

export default function EventsPage() {
    const upcoming = events.filter(isUpcoming);
    const past = events.filter((event) => !isUpcoming(event));
    const featured = upcoming[0];

    return (
        <div className={styles.page}>
            <section className={styles.hero}>
                <div className={styles.heroBg} aria-hidden="true">
                    {featured && (
                        <Image
                            src={featured.poster.src}
                            alt=""
                            fill
                            sizes="100vw"
                            className={styles.heroBgImage}
                        />
                    )}
                </div>
                <div className={styles.heroShade} aria-hidden="true" />
                <div className={`rh-container ${styles.heroInner}`}>
                    <div className={styles.heroCopy}>
                        <p className={styles.eyebrow}>Developer Events & Invitations</p>
                        <h1>
                            Events &amp; <em>Launches.</em>
                        </h1>
                        <p>
                            Be part of the moments that begin new addresses — groundbreaking
                            ceremonies, project launches and developer invitations, gathered
                            in one place.
                        </p>
                        <div className={styles.heroChips}>
                            <span>
                                <Sparkles size={14} aria-hidden="true" /> Hosted by Rahat
                                Associates
                            </span>
                            <span>
                                <MapPin size={14} aria-hidden="true" /> Islamabad &amp;
                                beyond
                            </span>
                        </div>
                    </div>
                    {featured && (
                        <aside className={styles.heroCard}>
                            <p className={styles.heroCardEyebrow}>Next Event</p>
                            <h2>{featured.kind}</h2>
                            <p className={styles.heroCardProject}>{featured.projectName}</p>
                            <ul>
                                <li>
                                    <CalendarDays size={15} aria-hidden="true" />
                                    {featured.dateLabel}
                                </li>
                                <li>
                                    <MapPin size={15} aria-hidden="true" />
                                    {featured.address}
                                </li>
                            </ul>
                            <Link href={`/events/${featured.slug}`} className={styles.heroCardLink}>
                                View Invitation <ArrowRight size={14} />
                            </Link>
                        </aside>
                    )}
                </div>
            </section>

            <section className={styles.upcoming} aria-labelledby="upcoming-events">
                <div className="rh-container">
                    <div className={styles.sectionHead}>
                        <div>
                            <p className={styles.eyebrow}>Mark Your Calendar</p>
                            <h2 id="upcoming-events">
                                Upcoming <em>Events.</em>
                            </h2>
                        </div>
                        <p>
                            Every event below is tied to a listed developer and project. Open
                            an invitation for the full details, venue map and calendar file.
                        </p>
                    </div>
                    {upcoming.length ? (
                        <div className={styles.spotlightList}>
                            {upcoming.map((event) => (
                                <EventSpotlight key={event.id} event={event} />
                            ))}
                        </div>
                    ) : (
                        <div className={styles.empty}>
                            <CalendarX2 size={30} aria-hidden="true" />
                            <div>
                                <h3>No upcoming events right now.</h3>
                                <p>
                                    New developer launches and ceremonies will appear here as
                                    soon as they are announced.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {past.length > 0 && (
                <section className={styles.past} aria-labelledby="past-events">
                    <div className="rh-container">
                        <div className={styles.sectionHead}>
                            <div>
                                <p className={styles.eyebrow}>Previously Held</p>
                                <h2 id="past-events">
                                    Past <em>Events.</em>
                                </h2>
                            </div>
                        </div>
                        <div className={styles.pastGrid}>
                            {past.map((event) => (
                                <Link
                                    key={event.id}
                                    href={`/events/${event.slug}`}
                                    className={styles.pastCard}
                                >
                                    <span className={styles.pastPoster}>
                                        <Image
                                            src={event.poster.src}
                                            alt={event.poster.alt}
                                            fill
                                            sizes="(min-width: 800px) 240px, 80vw"
                                        />
                                    </span>
                                    <span className={styles.pastBody}>
                                        <span className={styles.pastBadge}>Event Concluded</span>
                                        <strong>{event.kind}</strong>
                                        <span>{event.projectName}</span>
                                        <small>
                                            {event.dateLabel} · {event.address}
                                        </small>
                                    </span>
                                    <ArrowRight size={17} aria-hidden="true" />
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <section className={styles.cta}>
                <div className={`rh-container ${styles.ctaInner}`}>
                    <div>
                        <p className={styles.eyebrow}>Want to Attend or Enquire?</p>
                        <h2>
                            Speak to our team about <em>the project.</em>
                        </h2>
                        <p>
                            For invitation details, project pricing, payment plans or a site
                            visit, connect with SAFIZ MARKETING.
                        </p>
                    </div>
                    <div className={styles.ctaActions}>
                        <a
                            className={styles.goldButton}
                            href={genericWhatsappLink}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <MessageCircle size={16} /> Chat on WhatsApp
                        </a>
                        <Link className={styles.outlineButton} href="/projects/lake-view-apartments">
                            Explore Lake View Apartments <ArrowRight size={14} />
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
