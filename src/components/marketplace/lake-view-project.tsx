import Image from "next/image";
import Link from "next/link";
import {
    ArrowRight,
    ArrowUpDown,
    ArrowUpFromLine,
    BedDouble,
    Building2,
    CalendarDays,
    Cctv,
    Check,
    ConciergeBell,
    Download,
    Droplets,
    FileText,
    Flame,
    MapPin,
    MessageCircle,
    Plane,
    ShieldCheck,
    Sofa,
    Sparkles,
    Waves,
    Wifi,
    type LucideIcon,
} from "lucide-react";
import type { Developer, Project, PropertyUnit } from "@/types/marketplace";
import { projects } from "@/data/marketplace";
import { getEventByProject } from "@/data/events";
import {
    lakeViewAmenities,
    lakeViewBrochureNote,
    lakeViewDelivered,
    lakeViewFacilities,
    lakeViewFloorPlans,
    lakeViewInteriors,
    lakeViewInvestment,
    lakeViewLeadership,
    lakeViewLocation,
    lakeViewSpaces,
    lakeViewStats,
} from "@/data/lake-view";
import { whatsappLink } from "@/lib/whatsapp";
import { projectWhatsappLink } from "@/lib/whatsapp";
import { EventRibbon } from "@/components/events/event-ribbon";
import { MediaGallery } from "@/components/marketplace/gallery";
import { PropertyDetailActions } from "@/components/marketplace/property-detail-actions";
import shared from "@/components/marketplace/project-detail.module.css";
import styles from "@/components/marketplace/lake-view-project.module.css";
import mediaDimensions from "@/data/media-dimensions.json";

const dims = mediaDimensions as Record<string, { width: number; height: number }>;
const galleryItem = (src: string, alt: string) => ({
    src,
    alt,
    ...(dims[src] ?? { width: 1122, height: 472 }),
});

const facilityIcons: Record<string, LucideIcon> = {
    cctv: Cctv,
    flame: Flame,
    elevator: ArrowUpDown,
    sparkles: Sparkles,
    bell: ConciergeBell,
    stairs: ArrowUpFromLine,
    wifi: Wifi,
    droplets: Droplets,
    plane: Plane,
};

export function LakeViewProject({
    project,
    developer,
    units,
}: {
    project: Project;
    developer: Developer;
    units: PropertyUnit[];
}) {
    const event = getEventByProject(project.id);
    const whatsapp = projectWhatsappLink(project);
    const pricingWhatsapp = whatsappLink(
        "Hello SAFIZ MARKETING, I would like to know the current pricing, payment plan and availability for Lake View Apartments, Top City 1, Islamabad.",
    );
    const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(project.address)}`;
    const interiorGallery = lakeViewInteriors.map((item) =>
        galleryItem(item.image, `${item.title} — ${item.eyebrow}`),
    );
    const related = projects.filter(
        (item) => item.id !== project.id && item.developerId === project.developerId,
    );

    return (
        <div className={`${shared.page} ${styles.page}`}>
            <section className={shared.hero}>
                <Image
                    src={project.cover.src}
                    alt={project.cover.alt}
                    fill
                    sizes="100vw"
                    preload
                    className={shared.heroImage}
                />
                <div className={shared.heroShade} />
                <div className={styles.heroTopShade} aria-hidden="true" />
                <div className={`rh-container ${styles.heroInner}`}>
                    <div className={`${shared.heroCopy} ${styles.heroCopy}`}>
                        <p className={shared.eyebrow}>
                            Mixed-Use Project · Top City 1, Islamabad
                        </p>
                        <h1>{project.name}</h1>
                        <p>{project.description[0]}</p>
                        <div className={`${shared.actions} ${styles.heroActions}`}>
                            <a className={shared.goldButton} href="#overview">
                                Explore Project <ArrowRight size={15} />
                            </a>
                            {project.brochure && (
                                <a
                                    className={shared.lightOutlineButton}
                                    href={project.brochure}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <FileText size={16} /> Get Brochure
                                </a>
                            )}
                            {event && (
                                <Link
                                    className={shared.lightOutlineButton}
                                    href={`/events/${event.slug}`}
                                >
                                    <CalendarDays size={16} /> Event Invitation
                                </Link>
                            )}
                        </div>
                    </div>
                    <aside className={styles.heroAside}>
                        <div className={`${shared.heroLocation} ${styles.asideLocation}`}>
                            <MapPin size={16} /> {project.address}
                        </div>
                        <div className={`${shared.heroTags} ${styles.asideTags}`}>
                            {project.categories.map((category) => (
                                <span key={category}>{category}</span>
                            ))}
                            {event && <span>Groundbreaking · 28 Dec 2026</span>}
                        </div>
                        <div className={styles.asideActions}>
                            <PropertyDetailActions
                                projectId={project.id}
                                title={project.name}
                                shareUrl={`/projects/${project.slug}`}
                                dark
                            />
                        </div>
                    </aside>
                </div>
                <span className={shared.imageNote}>
                    Developer concept render · indicative imagery
                </span>
            </section>

            <section className={shared.facts}>
                <div className="rh-container">
                    <div>
                        <Building2 />
                        <p>
                            <span>Developer</span>
                            <Link href={`/developers/${developer.slug}`}>
                                {developer.name}
                            </Link>
                        </p>
                    </div>
                    <div>
                        <MapPin />
                        <p>
                            <span>Location</span>
                            <strong>Plot No. 27, Block C, Top City 1, Islamabad</strong>
                        </p>
                    </div>
                    <div>
                        <Waves />
                        <p>
                            <span>Property Type</span>
                            <strong>Furnished studios · Offices · Commercial</strong>
                        </p>
                    </div>
                    <div>
                        <FileText />
                        <p>
                            <span>Payment Plan</span>
                            <strong>Enquire for Details</strong>
                            <small>Flexible plans for early buyers</small>
                        </p>
                    </div>
                    <div>
                        <Download />
                        <p>
                            <span>Price List</span>
                            <strong>Enquire for Current Pricing</strong>
                        </p>
                    </div>
                </div>
            </section>

            {event && <EventRibbon event={event} />}

            <section className={styles.overview} id="overview">
                <div className="rh-container">
                    <div className={styles.overviewHead}>
                        <div>
                            <p className={shared.eyebrow}>Project Overview</p>
                            <h2>
                                Live Where the View <em>Lives with You.</em>
                            </h2>
                        </div>
                        <p className={styles.overviewLead}>
                            Lake View Apartments by Rahat Associates brings together a
                            distinctive apartment building, fully furnished studio
                            residences and commercial spaces in one carefully planned
                            lakeside destination.
                        </p>
                    </div>

                    <div className={styles.stats}>
                        {lakeViewStats.map((stat) => (
                            <div key={stat.label}>
                                <strong>{stat.value}</strong>
                                <span>{stat.label}</span>
                            </div>
                        ))}
                    </div>
                    <p className={styles.finePrint}>
                        Figures indicative — refer to official project documents.
                    </p>

                    <div className={styles.overviewGrid}>
                        <div className={styles.overviewCopy}>
                            {project.description.slice(1, 3).map((paragraph) => (
                                <p key={paragraph}>{paragraph}</p>
                            ))}
                            <div className={styles.overviewTags}>
                                <span>
                                    <Waves size={16} /> 73.5 Kanal lake frontage
                                </span>
                                <span>
                                    <Building2 size={16} /> G+6 mixed-use landmark
                                </span>
                                <span>
                                    <BedDouble size={16} /> 06 studio types
                                </span>
                                <span>
                                    <ArrowUpDown size={16} /> 24-hour lift
                                </span>
                            </div>
                        </div>
                        <div className={styles.overviewImage}>
                            <Image
                                src="/projects/lake-view-apartments-building.jpg"
                                alt="Lake View Apartments building render — G+6 lakeside façade with illuminated balconies"
                                fill
                                sizes="(min-width: 1000px) 26vw, 90vw"
                            />
                        </div>
                        <aside className={shared.developer}>
                            <div>
                                {developer.logo && (
                                    <Image
                                        src={developer.logo.src}
                                        alt={developer.logo.alt}
                                        width={51}
                                        height={55}
                                    />
                                )}
                                <div>
                                    <p className={shared.eyebrow}>A Project By</p>
                                    <h3>{developer.name}</h3>
                                </div>
                            </div>
                            <p>{developer.overview}</p>
                            <Link
                                className={shared.navyButton}
                                href={`/developers/${developer.slug}`}
                            >
                                View Developer Profile <ArrowRight size={15} />
                            </Link>
                        </aside>
                    </div>
                </div>
            </section>

            <section className={styles.spaces} id="spaces">
                <div className="rh-container">
                    <div className={styles.sectionHead}>
                        <div>
                            <p className={shared.eyebrow}>Explore the Spaces</p>
                            <h2>
                                Three ways to be <em>here.</em>
                            </h2>
                        </div>
                        <p className={shared.copy}>
                            Furnished studio residences, non-furnished offices and
                            commercial halls — planned together in one G+6 building.
                        </p>
                    </div>
                    <div className={styles.spaceGrid}>
                        {lakeViewSpaces.map((space) => (
                            <article className={styles.spaceCard} key={space.key}>
                                <div className={styles.spaceImage}>
                                    <Image
                                        src={space.image}
                                        alt={`${space.title} — interior concept render`}
                                        fill
                                        sizes="(min-width: 950px) 30vw, 90vw"
                                    />
                                    <span>{space.eyebrow}</span>
                                </div>
                                <div className={styles.spaceBody}>
                                    <p className={styles.spaceTag}>{space.tag}</p>
                                    <h3>{space.title}</h3>
                                    <p>{space.copy}</p>
                                    <div className={styles.spaceFoot}>
                                        <a href={space.href}>
                                            {space.cta} <ArrowRight size={13} />
                                        </a>
                                        <a
                                            href={whatsappLink(
                                                `Hello SAFIZ MARKETING, I would like details about ${space.title} at Lake View Apartments, Top City 1, Islamabad.`,
                                            )}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            Enquire <MessageCircle size={13} />
                                        </a>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className={styles.residences} id="residences">
                <div className="rh-container">
                    <div className={styles.sectionHead}>
                        <div>
                            <p className={shared.eyebrow}>Inside the Residences</p>
                            <h2>
                                Designed for calm, <em>finished for living.</em>
                            </h2>
                        </div>
                        <p className={shared.copy}>
                            Interior concepts and descriptions from the developer
                            brochure. Open any image to view it larger.
                        </p>
                    </div>
                    <div className={styles.interiorGallery}>
                        <MediaGallery
                            items={interiorGallery}
                            label="Lake View Apartments interior concepts"
                            showTitles
                        />
                    </div>
                    <div className={styles.interiorNotes}>
                        {lakeViewInteriors.map((item) => (
                            <article key={item.title}>
                                <p className={styles.noteEyebrow}>{item.eyebrow}</p>
                                <h3>{item.title}</h3>
                                <p>{item.copy}</p>
                                <ul>
                                    {item.points.map((point) => (
                                        <li key={point.label}>
                                            <Check size={13} aria-hidden="true" />
                                            <span>
                                                <strong>{point.label}</strong> — {point.detail}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className={styles.amenities} id="features">
                <div className="rh-container">
                    <div className={styles.sectionHead}>
                        <div>
                            <p className={shared.eyebrow}>Amenities & Facilities</p>
                            <h2>
                                Hotel-style service, <em>every day.</em>
                            </h2>
                        </div>
                        <p className={shared.copy}>
                            Apartment features and building facilities listed in the
                            developer brochure.
                        </p>
                    </div>
                    <div className={styles.amenityFeatureGrid}>
                        {lakeViewAmenities.map((item) => (
                            <article key={item.key} className={styles.amenityFeature}>
                                <span aria-hidden="true">
                                    {item.key === "furnished" ? (
                                        <Sofa size={24} />
                                    ) : (
                                        <ShieldCheck size={24} />
                                    )}
                                </span>
                                <div>
                                    <h3>{item.title}</h3>
                                    <p>{item.detail}</p>
                                </div>
                            </article>
                        ))}
                    </div>
                    <ul className={styles.facilityGrid}>
                        {lakeViewFacilities.map((facility) => {
                            const Icon = facilityIcons[facility.icon] ?? Sparkles;
                            return (
                                <li key={facility.name}>
                                    <span aria-hidden="true">
                                        <Icon size={20} />
                                    </span>
                                    {facility.name}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </section>

            <section className={styles.plans} id="floor-plans">
                <div className="rh-container">
                    <div className={styles.sectionHead}>
                        <div>
                            <p className={shared.eyebrow}>Floor Plans</p>
                            <h2>
                                Every floor, <em>thought through.</em>
                            </h2>
                        </div>
                        <p className={shared.copy}>
                            Covered areas include walls, as stated in the brochure. Open
                            any plan to inspect the layout and zoom in.
                        </p>
                    </div>
                    <div className={styles.planInfoGrid}>
                        {lakeViewFloorPlans.map((plan) => (
                            <article key={plan.title}>
                                <p className={styles.planTag}>{plan.tag}</p>
                                <h3>{plan.title}</h3>
                                <dl>
                                    <div>
                                        <dt>Covered area</dt>
                                        <dd>{plan.area}</dd>
                                    </div>
                                    <div>
                                        <dt>Spaces</dt>
                                        <dd>{plan.units}</dd>
                                    </div>
                                </dl>
                                <p>{plan.note}</p>
                            </article>
                        ))}
                    </div>
                    <div className={styles.planGallery}>
                        <MediaGallery
                            items={project.floorPlans}
                            label="Lake View Apartments floor plans"
                            plans
                        />
                    </div>
                    <p className={styles.note}>
                        Floor plans are reproduced from the developer brochure. Layouts,
                        dimensions and unit references are indicative and subject to
                        confirmation.
                    </p>
                </div>
            </section>

            <section className={styles.location} id="location">
                <div className="rh-container">
                    <div className={styles.sectionHead}>
                        <div>
                            <p className={shared.eyebrow}>Location & Access</p>
                            <h2>
                                Minutes from everything, <em>beside the lake.</em>
                            </h2>
                        </div>
                        <p className={shared.copy}>
                            Plot No. 27, Block C, Top City 1, Islamabad — with Srinagar
                            Highway, the motorway and the airport close by.
                        </p>
                    </div>
                    <div className={styles.locationGrid}>
                        <div className={styles.locationLeft}>
                            <div className={styles.minutes}>
                                {lakeViewLocation.minutes.map((item) => (
                                    <div key={item.label}>
                                        <strong>{item.value}</strong>
                                        <span>{item.label}</span>
                                    </div>
                                ))}
                            </div>
                            <div className={styles.lakeCard}>
                                <Waves size={26} aria-hidden="true" />
                                <div>
                                    <strong>{lakeViewLocation.lake}</strong>
                                    <span>{lakeViewLocation.lakeSqYards} lake frontage</span>
                                </div>
                            </div>
                            <ul className={styles.locationPoints}>
                                {lakeViewLocation.points.map((point) => (
                                    <li key={point.title}>
                                        <strong>{point.title}</strong>
                                        <span>{point.copy}</span>
                                    </li>
                                ))}
                            </ul>
                            <a
                                className={shared.goldButton}
                                href={mapLink}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                View on Google Maps <ArrowRight size={14} />
                            </a>
                        </div>
                        <div className={styles.locationRight}>
                            {project.locationMap && (
                                <div className={styles.mapGallery}>
                                    <MediaGallery
                                        items={[project.locationMap]}
                                        label="Lake View Apartments location map"
                                        plans
                                    />
                                </div>
                            )}
                            <p className={styles.note}>
                                Location map supplied in the developer brochure. Map
                                distances and travel times are indicative.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className={styles.investment} id="investment">
                <div className="rh-container">
                    <div className={styles.investmentHead}>
                        <div>
                            <p className={shared.eyebrow}>Own a Piece of the Lake</p>
                            <h2>
                                Investment <em>Opportunity.</em>
                            </h2>
                        </div>
                        <p className={styles.investmentQuote}>
                            “An address that works as hard as it inspires.”
                        </p>
                    </div>
                    <div className={styles.investmentGrid}>
                        {lakeViewInvestment.map((item, index) => (
                            <article key={item.title}>
                                <span>{String(index + 1).padStart(2, "0")}</span>
                                <div>
                                    <h3>{item.title}</h3>
                                    <p>{item.copy}</p>
                                </div>
                            </article>
                        ))}
                    </div>
                    <p className={styles.investmentNote}>
                        Points summarised from the developer brochure. Rental income and
                        capital appreciation are potential outcomes only, subject to market
                        demand, and are not a guarantee of returns. Flexible payment plans
                        are available for early buyers — confirm current terms with SAFIZ
                        MARKETING.
                    </p>
                </div>
            </section>

            <section className={styles.developerSection} id="developer">
                <div className="rh-container">
                    <div className={styles.developerGrid}>
                        <div>
                            <p className={shared.eyebrow}>The Developer</p>
                            <h2>
                                Built by <em>Rahat Associates.</em>
                            </h2>
                            <p className={styles.developerCopy}>
                                Founded in 2012 by Syed Amir Ali Shah, Rahat Associates began
                                as a brokerage and moved into real estate development in
                                2017. The company designs, builds and delivers residential,
                                commercial and mixed-use projects across Islamabad and
                                Kharian.
                            </p>
                            <div className={styles.leadership}>
                                {lakeViewLeadership.map((leader) => (
                                    <article key={leader.name}>
                                        <h3>{leader.name}</h3>
                                        <span>{leader.role}</span>
                                        <p>{leader.copy}</p>
                                    </article>
                                ))}
                            </div>
                            <Link
                                className={shared.navyButton}
                                href={`/developers/${developer.slug}`}
                            >
                                View Developer Profile <ArrowRight size={15} />
                            </Link>
                        </div>
                        <aside className={styles.delivered}>
                            <p className={shared.eyebrow}>Successfully Delivered Projects</p>
                            <h3>A portfolio across Islamabad &amp; Kharian</h3>
                            <ul>
                                {lakeViewDelivered.map((item) => (
                                    <li key={item.name}>
                                        <Building2 size={16} aria-hidden="true" />
                                        <div>
                                            <strong>{item.name}</strong>
                                            <span>{item.location}</span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                            <p className={styles.deliveredNote}>
                                Project list as presented in the developer brochure.
                            </p>
                        </aside>
                    </div>
                </div>
            </section>

            <section className={styles.pricing} id="inventory">
                <div className={`rh-container ${styles.pricingInner}`}>
                    <div>
                        <p className={shared.eyebrow}>Pricing &amp; Payment Plans</p>
                        <h2>
                            Pricing on <em>request.</em>
                        </h2>
                        <p>
                            Brochure pricing is not published. Structured payment plans are
                            available for early buyers — speak to our team for current
                            pricing, availability and terms.
                        </p>
                        <p className={styles.pricingNote}>
                            {units.length
                                ? "Published unit listings are shown below."
                                : "No unit price schedule has been supplied for this project yet."}
                        </p>
                    </div>
                    <div className={styles.pricingActions}>
                        <a
                            className={shared.goldButton}
                            href={pricingWhatsapp}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <MessageCircle size={16} /> Ask About Pricing{" "}
                            <ArrowRight size={14} />
                        </a>
                        <a
                            className={shared.lightOutlineButton}
                            href={project.brochure}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <Download size={15} /> Download Brochure
                        </a>
                    </div>
                </div>
            </section>

            <section className={styles.related}>
                <div className="rh-container">
                    <div className={styles.sectionHead}>
                        <div>
                            <p className={shared.eyebrow}>More from Rahat Associates</p>
                            <h2>
                                Explore other <em>developments.</em>
                            </h2>
                        </div>
                        <Link
                            className={shared.outlineButton}
                            href="/projects?developer=rahat-associates"
                        >
                            View All Projects <ArrowRight size={14} />
                        </Link>
                    </div>
                    <div className={styles.relatedGrid}>
                        {related.map((item) => (
                            <Link key={item.id} href={`/projects/${item.slug}`}>
                                <div className={styles.relatedImage}>
                                    <Image
                                        src={item.cover.src}
                                        alt={item.cover.alt}
                                        fill
                                        sizes="(min-width: 900px) 30vw, 90vw"
                                    />
                                </div>
                                <div className={styles.relatedBody}>
                                    <h3>{item.name}</h3>
                                    <p>
                                        <MapPin size={12} /> {item.address}
                                    </p>
                                    <span>
                                        View Project <ArrowRight size={13} />
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            <section className={shared.cta}>
                <div className={`rh-container ${styles.ctaInner}`}>
                    <div>
                        <h2>A better property conversation.</h2>
                        <p>
                            Talk to our team for pricing, payment plans, floor plans or a
                            site visit to Lake View Apartments.
                        </p>
                    </div>
                    <div className={shared.actions}>
                        <a
                            className={shared.goldButton}
                            href={whatsapp}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <MessageCircle size={16} /> Chat on WhatsApp{" "}
                            <ArrowRight size={14} />
                        </a>
                        <Link className={shared.outlineButton} href="/contact">
                            Get in Touch <ArrowRight size={14} />
                        </Link>
                    </div>
                </div>
            </section>

            <p className={styles.brochureNote}>{lakeViewBrochureNote}</p>
        </div>
    );
}
