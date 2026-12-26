import type { MetadataRoute } from "next";
import { developers, projects as staticProjects, propertyUnits as staticUnits } from "@/data/marketplace";
import { events } from "@/data/events";
import { getLiveProjects, getLiveProperties } from "@/lib/db/marketplace";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [liveProjects, liveProperties] = await Promise.all([
        getLiveProjects().catch(() => staticProjects),
        getLiveProperties().catch(() => staticUnits),
    ]);

    const projects = liveProjects.length ? liveProjects : staticProjects;
    const propertyUnits = liveProperties.length ? liveProperties : staticUnits;

    const routes = [
        "",
        "/properties",
        "/properties?purpose=airbnb",
        "/properties?purpose=rent",
        "/projects",
        "/developers",
        "/events",
        "/packages",
        "/calculator",
        "/list-your-property",
        "/about",
        "/contact",
        "/privacy",
        "/terms",
        ...projects.map((p) => `/projects/${p.slug}`),
        ...developers.map((d) => `/developers/${d.slug}`),
        ...events.map((event) => `/events/${event.slug}`),
        ...propertyUnits.map((u) => `/properties/${u.slug}`),
    ];

    const lastModified = new Date();
    return Array.from(new Set(routes)).map((path) => ({
        url: new URL(path || "/", site.url).href,
        lastModified,
        changeFrequency: ["/privacy", "/terms"].includes(path) ? "yearly" : "weekly",
        priority: path === "" ? 1 : ["/privacy", "/terms"].includes(path) ? 0.3 : 0.7,
    }));
}
