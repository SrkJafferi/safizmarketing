import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
    ArrowRight,
    ArrowUpRight,
    CalendarDays,
    CalendarPlus,
    ChevronRight,
    Clock,
    FileText,
    MapPin,
    MessageCircle,
    Phone,
    Sparkles,
    UserRound,
} from "lucide-react";
import {
    eventDirectionsUrl,
    events,
    getEventBySlug,
    getEventPhase,
} from "@/data/events";
import { site } from "@/lib/site";
import { whatsappLink } from "@/lib/whatsapp";
import {
    breadcrumbJsonLd,
    jsonLdScript,
    pageMetadata,
} from "@/lib/seo";
import { EventCountdown } from "@/components/events/event-countdown";
import { EventShareButtons } from "@/components/events/event-share";
import styles from "@/components/events/event-detail.module.css";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
    return events.map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const event = getEventBySlug((await params).slug);
    if (!event) return {};
    return pageMetadata({
        title: `${event.kind} — ${event.projectName}`,
        description: `${event.summary} ${event.dateLabel} at ${event.timeLabel}, ${event.address}.`,
        path: `/events/${event.slug}`,
        image: event.poster.src,
        imageAlt: event.poster.alt,
        imageWidth: event.poster.width,
        imageHeight: event.poster.height,
    });
}

export default async function EventPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const event = getEventBySlug((await params).slug);
    if (!event) notFound();

    const phase = getEventPhase(event);
    const concluded = phase === "concluded";
    const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(event.mapQuery)}`;
    const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(event.mapQuery)}&z=15&output=embed`;
    const rsvpLink = whatsappLink(
        `Hello SAFIZ MARKETING, I would like to attend the ${event.kind} of ${event.projectName} by Rahat Associates on ${event.dateLabel} at ${event.timeLabel}, ${event.address}. Please share the invitation details.`,
    );
    const eventJsonLd = {
        "@context": "https://schema.org",
        "@type": "Event",
        name: event.title,
        description: event.summary,
        startDate: event.startDate,
        endDate: event.endDate,
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        url: `${site.url}/events/${event.slug}`,
        image: [`${site.url}${event.poster.src}`],
        location: {
            "@type": "Place",
            name: event.venueName,
            address: {
                "@type": "PostalAddress",
                streetAddress: "Plot No. 27, Block C",
                addressLocality: "Top City 1, Islamabad",
                addressRegion: "Islamabad",
                addressCountry: "PK",
            },
        },
        organizer: {
            "@type": "Organization",
            name: "Rahat Associates",
            url: "https://www.rahatassociates.com.pk",
        },
    };

    return (
        <div className={styles.page}>
            <section className={styles.hero}>
                <div className={`rh-container ${styles.heroGrid}`}>
                    <div className={styles.heroCopy}>
                        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
                            <Link href="/">Home</Link>
                            <ChevronRight size={11} />
                            <Link href="/events">Events</Link>
                            <ChevronRight size={11} />
                            <span aria-current="page">{event.kind}</span>
                        </nav>
                        <p className={styles.eyebrow}>
                            {concluded
                                ? "Event Concluded"
                                : phase === "live"
                                  ? "Happening Now"
                                  : "You are cordially invited"}
                        </p>
                        <h1 className={styles.heroTitle}>
                            Groundbreaking <em>Ceremony</em>
                        </h1>
                        <p className={styles.heroSubtitle}>
                            of {event.projectName} <span>·</span> Top City 1, Islamabad
                        </p>
                        <p className={styles.heroSummary}>{event.summary}</p>
                        <div className={styles.heroActions}>
                            <a
                                className={styles.goldButton}
                                href={event.calendarFile}
                                download
                            >
                                <CalendarPlus size={16} /> Add to Calendar
                            </a>
                            <a
                                className={styles.outlineButton}
                                href={directionsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <MapPin size={16} /> Get Directions
                            </a>
                            <a
                                className={styles.outlineButton}
                                href={rsvpLink}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <MessageCircle size={16} /> RSVP on WhatsApp
                            </a>
                        </div>
                        <div className={styles.heroCountdown}>
                            <EventCountdown
                                startDate={event.startDate}
                                endDate={event.endDate}
                            />
                        </div>
                        <a className={styles.heroPhone} href={event.phone.href}>
                            <Phone size={14} aria-hidden="true" /> Invitation enquiries:{" "}
                            {event.phone.display}
                        </a>
                    </div>

                    <div className={styles.posterWrap}>
                        <div className={styles.posterGlow} aria-hidden="true" />
                        <div className={styles.posterFrame}>
                            <Image
                                src={event.poster.src}
                                alt={event.poster.alt}
                                fill
                                sizes="(min-width: 900px) 390px, 82vw"
                                preload
                            />
                        </div>
                        <span className={styles.posterLabel}>
                            <Sparkles size={13} aria-hidden="true" /> Official Invitation
                        </span>
                    </div>
                </div>
            </section>

            <section className={styles.facts} aria-label="Event details">
                <div className={`rh-container ${styles.factsGrid}`}>
                    <dl className={styles.fact}>
                        <span className={styles.factIcon} aria-hidden="true">
                            <CalendarDays size={19} />
                        </span>
                        <div>
                            <dt>Date</dt>
                            <dd>
                                {event.dateLabel}
                                <small>December 2026 · Islamabad</small>
                            </dd>
                        </div>
                    </dl>
                    <dl className={styles.fact}>
                        <span className={styles.factIcon} aria-hidden="true">
                            <Clock size={19} />
                        </span>
                        <div>
                            <dt>Time</dt>
                            <dd>
                                {event.timeLabel}
                                <small>{event.timezoneLabel}</small>
                            </dd>
                        </div>
                    </dl>
                    <dl className={styles.fact}>
                        <span className={styles.factIcon} aria-hidden="true">
                            <MapPin size={19} />
                        </span>
                        <div>
                            <dt>Venue</dt>
                            <dd>
                                {event.address}
                                <small>Top City 1, Islamabad</small>
                            </dd>
                        </div>
                    </dl>
                    {event.chiefGuest && (
                        <dl className={styles.fact}>
                            <span className={styles.factIcon} aria-hidden="true">
                                <UserRound size={19} />
                            </span>
                            <div>
                                <dt>Chief Guest</dt>
                                <dd>
                                    {event.chiefGuest.name}
                                    <small>{event.chiefGuest.role}</small>
                                </dd>
                            </div>
                        </dl>
                    )}
                </div>
            </section>

            <section className={styles.invitation} id="invitation">
                <div className={`rh-container ${styles.twoCol}`}>
                    <div className={styles.invitationCopy}>
                        <p className={styles.eyebrow}>The Invitation</p>
                        <h2>
                            An invitation to <em>begin.</em>
                        </h2>
                        <p>{event.invitationNote}</p>
                        {event.description.map((paragraph) => (
                            <p key={paragraph}>{paragraph}</p>
                        ))}
                    </div>
                    <aside className={styles.guestCard}>
                        <p className={styles.eyebrow}>Chief Guest</p>
                        {event.chiefGuest && (
                            <>
                                <h3>{event.chiefGuest.name}</h3>
                                <p className={styles.guestRole}>{event.chiefGuest.role}</p>
                            </>
                        )}
                        <p className={styles.guestNote}>
                            Join the Rahat Associates team and Chief Guest{" "}
                            {event.chiefGuest?.name ?? "our honoured guest"} as we mark the
                            start of construction on this G+6 mixed-use development beside a
                            73.5 Kanal lake in Top City 1, Islamabad.
                        </p>
                        <div className={styles.guestFoot}>
                            <a className={styles.guestPhone} href={event.phone.href}>
                                <Phone size={15} aria-hidden="true" /> {event.phone.display}
                            </a>
                            <span className={styles.guestHost}>Hosted by Rahat Associates</span>
                        </div>
                    </aside>
                </div>
            </section>

            <section className={styles.projectSection} id="development">
                <div className="rh-container">
                    <div className={styles.sectionHead}>
                        <div>
                            <p className={styles.eyebrow}>The Development</p>
                            <h2>{event.projectName}</h2>
                            <p>
                                {event.projectSummary} Pricing and structured payment plans
                                are available on request.
                            </p>
                        </div>
                        <Link
                            className={styles.textLink}
                            href={`/projects/${event.projectSlug}`}
                        >
                            Explore the Project <ArrowRight size={14} />
                        </Link>
                    </div>
                    <div className={styles.projectPanel}>
                        <div className={styles.projectImage}>
                            <Image
                                src="/projects/lake-view-apartments-cover.jpg"
                                alt="Lake View Apartments by Rahat Associates — lakeside exterior render, Top City 1, Islamabad"
                                fill
                                sizes="(min-width: 900px) 55vw, 100vw"
                            />
                            <span className={styles.projectImageNote}>
                                Developer concept render · indicative imagery
                            </span>
                        </div>
                        <div className={styles.projectBody}>
                            <p>
                                Set beside the water in Top City 1, Lake View Apartments
                                combines fully furnished serviced studio apartments,
                                non-furnished offices and commercial spaces at a single
                                address — planned for modern living comfort and lasting
                                value.
                            </p>
                            <dl className={styles.projectFacts}>
                                {event.projectFacts.map((fact) => (
                                    <div key={fact.label}>
                                        <dt>{fact.label}</dt>
                                        <dd>{fact.value}</dd>
                                    </div>
                                ))}
                            </dl>
                            <div className={styles.projectActions}>
                                <Link
                                    className={styles.navyButton}
                                    href={`/projects/${event.projectSlug}`}
                                >
                                    Explore Project <ArrowRight size={14} />
                                </Link>
                                <Link
                                    className={styles.softButton}
                                    href={`/projects/${event.projectSlug}#floor-plans`}
                                >
                                    View Floor Plans
                                </Link>
                                <a
                                    className={styles.softButton}
                                    href="/documents/lake-view-apartments-brochure.pdf"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <FileText size={14} /> Brochure
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className={styles.venue} id="venue">
                <div className={`rh-container ${styles.twoCol}`}>
                    <div className={styles.venueCopy}>
                        <p className={styles.eyebrow}>Venue & Directions</p>
                        <h2>
                            Plot No. 27, Block C,
                            <br />
                            <em>Top City 1, Islamabad.</em>
                        </h2>
                        <p>
                            The ceremony takes place at the Lake View Apartments site in
                            Top City 1 — two minutes from Srinagar Highway, three minutes
                            from the Lahore–Peshawar Motorway and five minutes from New
                            Islamabad International Airport.
                        </p>
                        <address className={styles.venueAddress}>
                            <MapPin size={17} aria-hidden="true" />
                            {event.address}
                        </address>
                        <div className={styles.venueActions}>
                            <a
                                className={styles.navyButton}
                                href={eventDirectionsUrl(event)}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Open in Google Maps <ArrowUpRight size={14} />
                            </a>
                            <a
                                className={styles.softButton}
                                href={event.calendarFile}
                                download
                            >
                                <CalendarPlus size={14} /> Add to Calendar
                            </a>
                        </div>
                    </div>
                    <div>
                        <div className={styles.mapFrame}>
                            <iframe
                                title={`Map showing ${event.venueName}, Top City 1, Islamabad`}
                                src={mapEmbedUrl}
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                allowFullScreen
                            />
                        </div>
                        <p className={styles.mapNote}>
                            Map based on the venue address printed on the invitation. Use
                            the directions link for turn-by-turn navigation.
                        </p>
                    </div>
                </div>
            </section>

            <section className={styles.shareSection}>
                <div className={`rh-container ${styles.shareBar}`}>
                    <div>
                        <p className={styles.eyebrow}>Spread the Word</p>
                        <h2>Share the invitation.</h2>
                        <p>
                            Invite friends, family and investors to the groundbreaking
                            ceremony of {event.projectName}.
                        </p>
                    </div>
                    <EventShareButtons
                        title={event.title}
                        path={`/events/${event.slug}`}
                        message={`You are invited to the ${event.kind} of ${event.projectName} by Rahat Associates on ${event.dateLabel} at ${event.timeLabel}, ${event.address}.`}
                    />
                </div>
            </section>

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={jsonLdScript(
                    eventJsonLd,
                    breadcrumbJsonLd([
                        { name: "Home", path: "/" },
                        { name: "Events", path: "/events" },
                        { name: event.kind, path: `/events/${event.slug}` },
                    ]),
                )}
            />
        </div>
    );
}
