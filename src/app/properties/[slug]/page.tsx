import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import {
    ArrowRight,
    ArrowUpDown,
    ArrowUpRight,
    BedDouble,
    Building2,
    CalendarDays,
    Car,
    CheckCircle2,
    Coins,
    Droplets,
    Dumbbell,
    FileText,
    Flame,
    Headset,
    Laptop,
    Lock,
    MapPin,
    MessageCircle,
    Phone,
    Ruler,
    ShieldCheck,
    Snowflake,
    Star,
    Store,
    Trees,
    Tv,
    UtensilsCrossed,
    WashingMachine,
    Waves,
    Wifi,
    Zap,
} from "lucide-react";

function getAmenityIcon(name: string) {
    const n = name.toLowerCase();
    if (/wifi|internet|fiber/.test(n)) return Wifi;
    if (/\bac\b|air condition|heating|cooling|hvac/.test(n)) return Snowflake;
    if (/kitchen|dining|cafe|food|bbq/.test(n)) return UtensilsCrossed;
    if (/\btv\b|netflix|theater|cinema|smart tv/.test(n)) return Tv;
    if (/parking|garage|car porch/.test(n)) return Car;
    if (/towel|linen|bed|room|servant/.test(n)) return BedDouble;
    if (/power|backup|generator|solar|electric/.test(n)) return Zap;
    if (/wash|laundry/.test(n)) return WashingMachine;
    if (/workspace|office|desk|conference/.test(n)) return Laptop;
    if (/lock|check-in|smart card|access/.test(n)) return Lock;
    if (/security|cctv|guard|gated|fire|safe/.test(n)) return ShieldCheck;
    if (/pool|jacuzzi|swim/.test(n)) return Waves;
    if (/gym|fitness|sauna/.test(n)) return Dumbbell;
    if (/elevator|lift/.test(n)) return ArrowUpDown;
    if (/lawn|garden|park|terrace|balcony|rooftop|view|orchard/.test(n)) return Trees;
    if (/gas/.test(n)) return Flame;
    if (/water|bore|washroom|bath/.test(n)) return Droplets;
    return CheckCircle2;
}
import { getDeveloper, getProject, getUnitBySlug, propertyUnits, unitSizeLabel, unitTypeLabel } from "@/data/marketplace";
import { Breadcrumbs } from "@/components/marketplace/common";
import { MediaGallery } from "@/components/marketplace/gallery";
import { UnitGallery } from "@/components/marketplace/unit-gallery";
import { formatExactPkr, formatPkr } from "@/lib/format";
import { listingAmount, listingPurpose, listingPurposes, listingPriceLabel, occupancyLabel, isAirbnbListing } from "@/lib/listings";
import { ListingBadges } from "@/components/marketplace/listing-badges";
import { unitWhatsappLink } from "@/lib/whatsapp";
import { contact } from "@/lib/site";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";
import { FavoriteShareIcons } from "@/components/marketplace/property-detail-actions";
import { MessageSellerButton } from "@/components/marketplace/message-seller-button";
import { PropertyViewTracker } from "@/components/marketplace/property-view-tracker";
import { AirbnbBookingCard } from "@/components/marketplace/airbnb-booking-card";
import { SellerCard, type PublicSellerDTO } from "@/components/marketplace/seller-card";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { getLiveProjectBySlug, getLivePropertyBySlug } from "@/lib/db/marketplace";
import type { Project } from "@/types/marketplace";
import styles from "@/components/marketplace/property-detail.module.css";
export const dynamic = "force-dynamic";
export function generateStaticParams() { return propertyUnits.map((unit) => ({ slug: unit.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const unit = (await getLivePropertyBySlug(slug)) ?? getUnitBySlug(slug);
    if (!unit) return {};
    const project = (await getLiveProjectBySlug(unit.projectId)) ?? getProject(unit.projectId);
    const location = unit.address || project?.address || `${unit.area || ""} ${unit.city || "Islamabad"}`.trim();
    if (unit.projectId === "rahat-heights") return pageMetadata({ title: `Unit ${unit.unitNumber} for ${listingPurposes(unit).length > 1 ? "Sale & Rent" : "Sale"} at Rahat Heights`, description: `${unitTypeLabel(unit)}, ${unit.floor} Floor, ${unitSizeLabel(unit)} at Rahat Heights, ${location}. ${listingPurposes(unit).map(p => `${listingPriceLabel(unit,p)}: ${formatPkr(listingAmount(unit,p))}`).join(". ")}.${unit.furnished ? " Furnished." : ""} Enquire through SAFIZMARKETING.`, path: `/properties/${unit.slug}` });
    return pageMetadata({ title: `${unit.title || unit.unitNumber} – ${location}`, description: `Explore ${unit.title || unit.unitNumber} in ${location}.${unit.sizeSqFt != null ? ` Size: ${unitSizeLabel(unit)}.` : ""}${Number.isFinite(unit.price) && unit.price > 0 ? ` Price: ${formatPkr(unit.price)}.` : ""} View details and message the seller on SAFIZMARKETING.`, path: `/properties/${unit.slug}` });
}
export default async function PropertyPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const unit = (await getLivePropertyBySlug(slug)) ?? getUnitBySlug(slug);
    if (!unit) notFound();
    if (slug !== unit.slug) permanentRedirect(`/properties/${unit.slug}`);
    const liveProj = await getLiveProjectBySlug(unit.projectId);
    const fallbackProject: Project = {
        id: "standalone-listings",
        slug: "properties",
        developerId: "owner",
        name: unit.area ? `${unit.area}, ${unit.city || "Islamabad"}` : "SAFIZ Marketplace",
        city: unit.city || "Islamabad",
        area: unit.area || "",
        address: unit.address || `${unit.area || ""}, ${unit.city || "Islamabad"}`,
        projectType: "Owner Listing",
        categories: [unit.category],
        overview: unit.description || "",
        description: unit.description ? [unit.description] : [],
        cover: unit.images?.[0] ?? { src: "/images/hero-residence.jpg", alt: unit.title || unit.unitNumber, width: 1400, height: 1000 },
        gallery: unit.images ?? [],
        floorPlans: [],
        amenities: unit.amenities ?? [],
        brochure: "",
        featured: unit.featured,
    };
    const project = liveProj ?? getProject(unit.projectId) ?? fallbackProject;
    const developer = getDeveloper(project.developerId) ?? {
        id: "safiz-marketplace",
        slug: "rahat-associates",
        name: "SAFIZ MARKETING",
        location: project.city,
        overview: "Verified listing on SAFIZ MARKETING.",
        description: [],
    };
    const plan = listingPurpose(unit) === "sale" && unit.downPayment != null && unit.installmentAmount != null ? project.paymentPlan : undefined;
    const latestInventory = unit.projectId === "rahat-heights";
    const related = unit.isStandalone ? [] : propertyUnits.filter((item) => item.id !== unit.id && item.projectId === project.id && item.type === unit.type && listingPurpose(item) === listingPurpose(unit)).slice(0, 3);
    let sellerInfo: PublicSellerDTO | null = null;
    if (unit.ownerId && isSupabaseAdminConfigured()) {
        try {
            const adminSb = createAdminClient();
            const [{ data: prof }, { count }] = await Promise.all([
                adminSb
                    .from("profiles")
                    .select("id, full_name, company_name, phone, bio, is_verified")
                    .eq("id", unit.ownerId)
                    .maybeSingle(),
                adminSb
                    .from("properties")
                    .select("id", { count: "exact", head: true })
                    .eq("owner_id", unit.ownerId)
                    .eq("status", "published"),
            ]);
            if (prof) {
                sellerInfo = {
                    id: prof.id as string,
                    fullName: (prof.full_name as string) || "Property Owner",
                    companyName: (prof.company_name as string | null) ?? null,
                    phone: (prof.phone as string | null) ?? null,
                    bio: (prof.bio as string | null) ?? null,
                    isVerified: Boolean(prof.is_verified),
                    listingsCount: count ?? 1,
                };
            }
        } catch {
            sellerInfo = null;
        }
    }
    const images = (unit.images?.length ? unit.images : [project.cover, ...project.gallery]).filter((item, index, all) => all.findIndex((other) => other.src === item.src) === index);
    const isStandalone = Boolean(unit.isStandalone);
    const displayTitle = isStandalone ? (unit.title || unit.unitNumber) : unit.unitNumber;
    const categoryDisplay = isStandalone ? (unit.category || unitTypeLabel(unit)) : unitTypeLabel(unit);
    const detailEntries = Object.entries(unit.categoryDetails ?? {}).filter(([, val]) => val !== null && val !== undefined && val !== "");
    const formatDetailKey = (k: string) => k.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    const formatDetailVal = (v: unknown) => (typeof v === "boolean" ? (v ? "Yes" : "No") : typeof v === "number" ? v.toLocaleString("en-PK") : String(v));
    const highlights = isStandalone ? [
        { icon: MapPin, title: "Prime Location", copy: `Located in ${project.area || project.city}, ${project.city}.` },
        { icon: CalendarDays, title: unit.priceLabel || "Owner Listing", copy: "Direct listing published by the property owner on SAFIZ MARKETING." },
        { icon: FileText, title: "Property Details", copy: `${categoryDisplay} · ${unitSizeLabel(unit)}${unit.bedrooms ? ` · ${unit.bedrooms} Bed` : ""}${unit.bathrooms ? ` · ${unit.bathrooms} Bath` : ""}.` },
        { icon: Headset, title: "SAFIZ MARKETING Support", copy: "Message the owner directly or chat with our team for viewing details." },
    ] : [
        { icon: MapPin, title: "Prime Location", copy: `Located in ${project.area}, ${project.city}. Explore the project's location and connections.` },
        latestInventory ? { icon: CalendarDays, title: listingPurpose(unit) === "rent" ? "Arrange a Viewing" : "Current Listing", copy: "Contact our team to confirm the latest details and arrange a property viewing." } : { icon: CalendarDays, title: "Published Payment Plan", copy: `${unit.installmentCount} ${unit.paymentFrequency} installments, as provided in the developer price list.` },
        latestInventory ? { icon: FileText, title: "Latest Inventory Sheet", copy: "Price and unit information are supplied in the client’s current inventory sheet." } : { icon: FileText, title: "Developer Price List", copy: "Review the published price and original project documentation." },
        { icon: Headset, title: "SAFIZ MARKETING Support", copy: "Get guidance on unit details, availability and the next steps." },
    ];
    return <div className={styles.page}>
        <div className={styles.headerBackdrop} />
        <div className={styles.breadcrumb}><div className="rh-container"><Breadcrumbs items={isStandalone ? [{ label: "Properties", href: "/properties" }, { label: displayTitle }] : [{ label: "Properties", href: "/properties" }, { label: project.name, href: `/projects/${project.slug}` }, { label: `${unit.unitNumber} · ${unit.floor}` }]} /></div></div>
        <section className={styles.overview}><div className={`rh-container ${styles.overviewGrid}`}>
            <div className={styles.leftColumn}>
                <UnitGallery items={images} label={categoryDisplay} actualUnitMedia={unit.actualUnitMedia} />
                {sellerInfo && <SellerCard seller={sellerInfo} propertyTitle={displayTitle} />}
            </div>
            <div className={styles.summary}>
                <div className={styles.summaryContent}>
                    <div className={styles.summaryTop}>
                        <p className={styles.eyebrow}>{unit.floor && unit.floor !== "—" ? `${unit.floor} floor · ` : ""}{unit.category}</p>
                        {unit.featured && <span><Star size={12} fill="currentColor" />Featured Unit</span>}
                    </div>
                    <div className={styles.badgesActionRow}>
                        <ListingBadges unit={unit} />
                        <FavoriteShareIcons propertyId={unit.id} title={displayTitle} shareUrl={`/properties/${unit.slug}`} />
                    </div>
                    <h1>{displayTitle}</h1>
                    <p className={styles.type}>{categoryDisplay}</p>
                    {!isStandalone && <Link className={styles.projectLink} href={`/projects/${project.slug}`}><Building2 size={16} />{project.name}<ArrowRight size={14} /></Link>}
                    <p className={styles.meta}><MapPin size={15} />{project.address}</p>
                    {isStandalone ? <p className={styles.meta}><Building2 size={15} />Listed by Property Owner</p> : <Link className={styles.meta} href={`/developers/${developer.slug}`}><Building2 size={15} />By {developer.name}</Link>}
                    <div className={styles.priceBox}>
                        <div className={listingPurposes(unit).length > 1 ? styles.dualPrice : undefined}>
                            {listingPurposes(unit).map(purpose => (
                                <div key={purpose} className={styles.price}>
                                    <p className={styles.eyebrow}>{latestInventory ? `${purpose === "rent" ? "For Rent" : "For Sale"} · ` : ""}{listingPriceLabel(unit, purpose)}</p>
                                    <strong>{formatPkr(listingAmount(unit, purpose))}</strong>
                                </div>
                            ))}
                        </div>
                    </div>
                    <dl className={styles.facts}>
                        {[{ icon: Ruler, title: "Size", value: unitSizeLabel(unit) }, { icon: Store, title: "Floor", value: unit.floor || "—" }, { icon: Building2, title: "Property Type", value: categoryDisplay }].map((fact) => (
                            <div key={fact.title}><fact.icon aria-hidden="true" /><div><dt>{fact.title}</dt><dd>{fact.value}</dd></div></div>
                        ))}
                    </dl>
                    {unit.notes === "Air BNB" && <p className={styles.inventoryNote}>Client sheet note: Air BNB</p>}
                    <p className={styles.availability}>{occupancyLabel(unit) ? `${occupancyLabel(unit)} · ` : ""}Contact for current availability</p>
                </div>
                <div className={styles.actionsWrap}>
                    <div className={styles.ctaRow}>
                        {latestInventory && listingPurposes(unit).length > 1 ? (
                            listingPurposes(unit).map(purpose => (
                                <a key={purpose} className={purpose === "rent" ? styles.outlineButton : styles.primaryButton} href={unitWhatsappLink(unit, purpose)} target="_blank" rel="noopener noreferrer">
                                    <MessageCircle size={16} />{purpose === "rent" ? "Enquire to Rent" : "Enquire to Buy"}
                                </a>
                            ))
                        ) : (
                            <>
                                <a className={styles.primaryButton} href={unitWhatsappLink(unit)} target="_blank" rel="noopener noreferrer">
                                    <MessageCircle size={16} />Ask about this {isStandalone ? "property" : "unit"}
                                </a>
                                <a className={styles.outlineButton} href={unitWhatsappLink(unit)} target="_blank" rel="noopener noreferrer">
                                    <MessageCircle size={16} />Chat on WhatsApp
                                </a>
                            </>
                        )}
                    </div>
                    <MessageSellerButton
                        propertyId={unit.id}
                        subject={displayTitle}
                        label="Message Seller"
                        className="w-full !bg-[#c3a77a] !text-[#061827] hover:!bg-[#d8c09a]"
                    />
                    {unit.video && <a className={styles.tourLink} href="#property-tour">Watch Property Tour<ArrowRight size={15} /></a>}
                </div>
                <PropertyViewTracker propertyId={unit.id} />
            </div>
        </div></section>
        <div className="rh-container">
            {isAirbnbListing(unit) && (unit.nightlyRate || unit.price > 0) && (
                <div className="mt-8">
                    <AirbnbBookingCard
                        propertyId={unit.id}
                        title={displayTitle}
                        nightlyRate={Number(unit.nightlyRate || unit.price || 0)}
                        cleaningFee={Number(unit.categoryDetails?.cleaning_fee || 0)}
                        maxGuests={Number(unit.categoryDetails?.max_guests || 4)}
                        minNights={Number(unit.categoryDetails?.min_nights || 1)}
                        checkinTime={typeof unit.categoryDetails?.checkin_time === "string" ? unit.categoryDetails.checkin_time : undefined}
                        checkoutTime={typeof unit.categoryDetails?.checkout_time === "string" ? unit.categoryDetails.checkout_time : undefined}
                    />
                </div>
            )}
            {isStandalone && (unit.description || detailEntries.length > 0 || (unit.amenities && unit.amenities.length > 0)) && <section className={styles.plans}>
                {unit.description && <div className="mb-8"><p className={styles.eyebrow}>Property Description</p><h2>About this property.</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#68727a]">{unit.description}</p></div>}
                {detailEntries.length > 0 && <div className="mb-8 mt-10"><p className={styles.eyebrow}>Specifications</p><dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{detailEntries.map(([k, v]) => <div key={k} className="rounded-xl border border-[#061827]/12 bg-white px-4 py-3"><dt className="text-[11px] font-semibold uppercase tracking-wider text-[#68727a]">{formatDetailKey(k)}</dt><dd className="mt-1 text-sm font-semibold text-[#061827]">{formatDetailVal(v)}</dd></div>)}</dl></div>}
                {unit.amenities && unit.amenities.length > 0 && <div className="mt-8"><p className={styles.eyebrow}>Features & Amenities</p><div className="mt-3 flex flex-wrap gap-2.5">{unit.amenities.map((a) => { const Icon = getAmenityIcon(a); return <span key={a} className="inline-flex items-center gap-2 rounded-full border border-[#061827]/12 bg-white px-4 py-2 text-xs font-semibold text-[#061827] shadow-[0_2px_8px_rgba(4,27,43,0.04)]"><Icon size={14} className="shrink-0 text-[#8b7654]" aria-hidden="true" />{a}</span>; })}</div></div>}
            </section>}
            {plan && <section className={styles.payment}>
                <div className={styles.sectionHead}><div><p className={styles.eyebrow}>{plan.sourceLabel} · Page {unit.sourcePage}</p><h2>Your published payment plan.</h2></div><p>These are the amounts provided in the published developer plan. Generic financing estimates are available separately in the mortgage calculator.</p></div>
                <div className={styles.paymentGrid}>{[
                    { icon: Coins, title: "Down Payment", copy: `${plan.downPercent}% down payment`, amount: unit.downPayment },
                    { icon: CalendarDays, title: "Quarterly Installments", copy: `Each of ${unit.installmentCount} quarterly installments`, amount: unit.installmentAmount },
                    { icon: FileText, title: "Total Developer Price", copy: "As per published price list", amount: unit.price },
                ].map((item) => <div key={item.title}><span className={styles.iconCircle}><item.icon /></span><div><h3>{item.title}</h3><p>{item.copy}</p><strong>{formatExactPkr(item.amount!)}</strong></div></div>)}</div>
                <div className={styles.paymentFoot}><nav aria-label="Payment plan resources"><a href={unit.source} target="_blank" rel="noopener noreferrer">View original price list<ArrowUpRight size={14} /></a><Link href={`/projects/${project.slug}#inventory`}>Compare project inventory<ArrowRight size={14} /></Link><Link href="/calculator">Mortgage estimate<ArrowRight size={14} /></Link></nav>{plan.note && <p>{plan.note}</p>}</div>
            </section>}
            {unit.video && <section id="property-tour" className={styles.plans} aria-labelledby="property-tour-heading"><p className={styles.eyebrow}>Unit {unit.unitNumber} · Client-supplied video</p><h2 id="property-tour-heading">Watch Property Tour</h2><video className={styles.tourVideo} aria-label={`Unit ${unit.unitNumber} property tour`} controls playsInline preload="metadata" poster={unit.videoPoster} src={unit.video} /></section>}
            {project.floorPlans.length > 0 && <section className={styles.plans}><div className={styles.sectionHead}><div><p className={styles.eyebrow}>Understand the Layout</p><h2>Project floor plans.</h2></div><p>Plans are from the developer brochure. Confirm the layout applicable to this unit with SAFIZ MARKETING.</p></div><MediaGallery items={project.floorPlans} label={`${project.name} floor plans`} plans /></section>}
            <section className={styles.highlights} style={{ marginTop: "100px" }}><div className={styles.sectionHead}><div><p className={styles.eyebrow}>Why This {isStandalone ? "Property" : "Unit"} Stands Out</p><h2>{unit.type === "apartment" ? "A smart choice for modern living." : "A smart space for your next move."}</h2></div><p>Explore this {categoryDisplay.toLowerCase()} at {project.name}, with current listing and project information.</p></div>{latestInventory && <p className={styles.inventoryNote}>Prices and availability are based on the latest information supplied by the property owner/developer and may change. Contact SAFIZMARKETING for current details. <a href={unit.source} target="_blank" rel="noopener noreferrer">View latest inventory sheet</a></p>}<div className={styles.highlightGrid}>{highlights.map((item) => <div key={item.title}><span className={styles.iconCircle}><item.icon /></span><div><h3>{item.title}</h3><p>{item.copy}</p></div></div>)}</div></section>
        </div>
        {related.length > 0 && <section className={styles.related}><div className="rh-container"><div className={styles.sectionHead}><div><p className={styles.eyebrow}>In the Same Project</p><h2>Other spaces to consider.</h2></div><Link href={`/properties?project=${project.id}`}>View all units in {project.name}<ArrowRight size={15} /></Link></div><div className={styles.relatedGrid}>{related.map((item) => <article key={item.id}><Link className={styles.relatedPhoto} href={`/properties/${item.slug}`}><Image src={item.images?.[0]?.src ?? project.cover.src} alt={item.images?.[0]?.alt ?? project.cover.alt} fill sizes="(min-width: 1000px) 29vw, 90vw" className="object-cover" /><span>{unitTypeLabel(item)}</span></Link><div className={styles.relatedBody}>{latestInventory && <ListingBadges unit={item}/>}<h3><Link href={`/properties/${item.slug}`}>{item.unitNumber}</Link></h3><p>{project.name} · {item.floor} floor</p><p className={styles.meta}><MapPin size={12} />{project.address}</p><div className={styles.relatedPrice}><span><Ruler size={13} />{unitSizeLabel(item)}</span><strong>{formatPkr(item.price)}</strong></div><div className={styles.relatedActions}><Link href={`/properties/${item.slug}`}>View details<ArrowUpRight size={13} /></Link><a href={unitWhatsappLink(item)} target="_blank" rel="noopener noreferrer"><MessageCircle size={14} />WhatsApp</a></div></div></article>)}</div></div></section>}
        <section className={styles.help}><div className="rh-container"><div><p className={styles.eyebrow}>Have Questions?</p><h2>Need help deciding?</h2><p>Our team is here to help you with unit details, availability and payment plan information.</p></div><div className={styles.helpActions}>{latestInventory ? listingPurposes(unit).map(purpose => <a key={purpose} className={purpose === "rent" ? styles.outlineButton : styles.primaryButton} href={unitWhatsappLink(unit,purpose)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/>{purpose === "rent" ? "Enquire to Rent" : "Enquire to Buy"}</a>) : <a className={styles.primaryButton} href={unitWhatsappLink(unit)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/>Chat on WhatsApp</a>}<a className={styles.outlineButton} href={contact.phoneHref}><Phone size={17} />Contact us</a></div></div></section>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Properties", path: "/properties" }, { name: isStandalone ? displayTitle : `${unit.unitNumber} · ${project.name}`, path: `/properties/${unit.slug}` }]))} />
    </div>;
}
