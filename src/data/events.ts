import type { Media } from "@/types/marketplace";
import mediaDimensions from "./media-dimensions.json";

export type DeveloperEvent = {
    id: string;
    slug: string;
    developerId: string;
    projectId: string;
    projectSlug: string;
    projectName: string;
    kind: string;
    title: string;
    shortTitle: string;
    startDate: string;
    endDate: string;
    dateLabel: string;
    timeLabel: string;
    timezoneLabel: string;
    venueName: string;
    address: string;
    city: string;
    mapQuery: string;
    chiefGuest?: { name: string; role: string };
    summary: string;
    description: string[];
    invitationNote: string;
    phone: { display: string; href: string };
    poster: Media;
    calendarFile: string;
    projectSummary: string;
    projectFacts: { value: string; label: string }[];
};

const posterSrc = "/events/lake-view-groundbreaking-ceremony.jpg";
const posterSize =
    (mediaDimensions as Record<string, { width: number; height: number }>)[
        posterSrc
    ] ?? { width: 1086, height: 1448 };

export const events: DeveloperEvent[] = [
    {
        id: "lake-view-groundbreaking-ceremony",
        slug: "lake-view-groundbreaking-ceremony",
        developerId: "rahat-associates",
        projectId: "lake-view-apartments",
        projectSlug: "lake-view-apartments",
        projectName: "The Lake View Apartments",
        kind: "Groundbreaking Ceremony",
        title: "Groundbreaking Ceremony — The Lake View Apartments",
        shortTitle: "Groundbreaking Ceremony",
        startDate: "2026-12-28T14:00:00+05:00",
        endDate: "2026-12-28T16:00:00+05:00",
        dateLabel: "Monday, 28 December 2026",
        timeLabel: "2:00 PM",
        timezoneLabel: "Pakistan Standard Time (UTC+5)",
        venueName: "Plot No. 27, Block C, Top City 1",
        address: "Plot No. 27, Block C, Top City 1, Islamabad",
        city: "Islamabad",
        mapQuery: "Plot No. 27, Block C, Top City 1, Islamabad",
        chiefGuest: {
            name: "Mr. Ghulam Yasin",
            role: "Executive Director, Top City 1",
        },
        summary:
            "You are cordially invited to the groundbreaking ceremony of The Lake View Apartments by Rahat Associates — a new lakeside address bringing furnished serviced studios, offices and commercial spaces to Top City 1, Islamabad.",
        description: [
            "Rahat Associates marks the beginning of construction on Lake View Apartments, its new lakeside development in Top City 1, Islamabad.",
            "The ceremony will be graced by Chief Guest Mr. Ghulam Yasin, Executive Director, Top City 1. Join the Rahat Associates team as we break ground on this G+6 mixed-use development beside a 73.5 Kanal lake.",
        ],
        invitationNote:
            "Rahat Associates cordially invites you to the groundbreaking ceremony of The Lake View Apartments — a new lakeside address bringing furnished serviced studios, offices and commercial spaces to Top City 1, Islamabad.",
        phone: { display: "0333 5551377", href: "tel:+923335551377" },
        poster: {
            src: posterSrc,
            alt: "Invitation poster for the Groundbreaking Ceremony of The Lake View Apartments by Rahat Associates — Monday, 28 December 2026 at 2:00 PM, Plot No. 27, Block C, Top City Islamabad. Chief Guest Mr. Ghulam Yasin, Executive Director, Top City 1.",
            ...posterSize,
        },
        calendarFile: "/events/lake-view-groundbreaking-ceremony.ics",
        projectSummary:
            "A lakeside address in Top City 1, Islamabad, bringing fully furnished serviced studio apartments, offices and commercial spaces together beside a 73.5 Kanal lake.",
        projectFacts: [
            { value: "G+6", label: "Mixed-use landmark" },
            { value: "06", label: "Studio types" },
            { value: "73.5 Kanal", label: "Lakeside frontage" },
            { value: "2 min", label: "Srinagar Highway" },
        ],
    },
];

export type EventPhase = "upcoming" | "live" | "concluded";

export function getEventPhase(event: DeveloperEvent, now = new Date()): EventPhase {
    const start = new Date(event.startDate).getTime();
    const end = new Date(event.endDate).getTime();
    const current = now.getTime();
    if (current < start) return "upcoming";
    if (current <= end) return "live";
    return "concluded";
}

export function getEventBySlug(slug: string) {
    return events.find((event) => event.slug === slug || event.id === slug);
}

export function getEventsByDeveloper(developerId: string) {
    return events
        .filter((event) => event.developerId === developerId)
        .sort(
            (a, b) =>
                new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
        );
}

export function getUpcomingEvents(now = new Date()) {
    return events
        .filter((event) => getEventPhase(event, now) !== "concluded")
        .sort(
            (a, b) =>
                new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
        );
}

export function getEventByProject(projectId: string, now = new Date()) {
    const matches = events.filter((event) => event.projectId === projectId);
    return (
        matches.find((event) => getEventPhase(event, now) !== "concluded") ??
        matches[0]
    );
}

export function eventDirectionsUrl(event: DeveloperEvent) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.mapQuery)}`;
}

export function eventCalendarUrl(event: DeveloperEvent, siteUrl: string) {
    return `${siteUrl}${event.calendarFile}`;
}
