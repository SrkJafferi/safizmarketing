import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowRight, ArrowUpRight, Building2, CalendarDays, Coins, FileText, Headset, MapPin, MessageCircle, Phone, Ruler, Star, Store } from "lucide-react";
import { getDeveloper, getProject, getUnitBySlug, propertyUnits, unitSizeLabel, unitTypeLabel } from "@/data/marketplace";
import { Breadcrumbs } from "@/components/marketplace/common";
import { MediaGallery } from "@/components/marketplace/gallery";
import { UnitGallery } from "@/components/marketplace/unit-gallery";
import { formatExactPkr, formatPkr } from "@/lib/format";
import { listingAmount, listingPurpose, listingPurposes, listingPriceLabel, occupancyLabel } from "@/lib/listings";
import { ListingBadges } from "@/components/marketplace/listing-badges";
import { unitWhatsappLink } from "@/lib/whatsapp";
import { contact } from "@/lib/site";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";
import { PropertyDetailActions } from "@/components/marketplace/property-detail-actions";
import { PropertyViewTracker } from "@/components/marketplace/property-view-tracker";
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
            <UnitGallery items={images} label={categoryDisplay} actualUnitMedia={unit.actualUnitMedia} />
            <div className={styles.summary}>
                <div className={styles.summaryTop}><p className={styles.eyebrow}>{unit.floor && unit.floor !== "—" ? `${unit.floor} floor · ` : ""}{unit.category}</p>{unit.featured && <span><Star size={12} fill="currentColor" />Featured Unit</span>}</div>
                <ListingBadges unit={unit}/><h1>{displayTitle}</h1><p className={styles.type}>{categoryDisplay}</p>
                {!isStandalone && <Link className={styles.projectLink} href={`/projects/${project.slug}`}><Building2 size={16} />{project.name}<ArrowRight size={14} /></Link>}
                <p className={styles.meta}><MapPin size={15} />{project.address}</p>
                {isStandalone ? <p className={styles.meta}><Building2 size={15} />Listed by Property Owner</p> : <Link className={styles.meta} href={`/developers/${developer.slug}`}><Building2 size={15} />By {developer.name}</Link>}
                <div className={listingPurposes(unit).length > 1 ? styles.dualPrice : undefined}>{listingPurposes(unit).map(purpose => <div key={purpose} className={styles.price}><p className={styles.eyebrow}>{latestInventory ? `${purpose === "rent" ? "For Rent" : "For Sale"} · ` : ""}{listingPriceLabel(unit,purpose)}</p><strong>{formatPkr(listingAmount(unit,purpose))}</strong></div>)}</div>
                <dl className={styles.facts}>{[{ icon: Ruler, title: "Size", value: unitSizeLabel(unit) }, { icon: Store, title: "Floor", value: unit.floor || "—" }, { icon: Building2, title: "Property Type", value: categoryDisplay }].map((fact) => <div key={fact.title}><fact.icon aria-hidden="true" /><div><dt>{fact.title}</dt><dd>{fact.value}</dd></div></div>)}</dl>
                {unit.notes === "Air BNB" && <p className={styles.inventoryNote}>Client sheet note: Air BNB</p>}
                <p className={styles.availability}>{occupancyLabel(unit) ? `${occupancyLabel(unit)} · ` : ""}Contact for current availability</p>
                {latestInventory ? listingPurposes(unit).map(purpose => <a key={purpose} className={purpose === "rent" ? styles.outlineButton : styles.primaryButton} href={unitWhatsappLink(unit,purpose)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/>{purpose === "rent" ? "Enquire to Rent" : "Enquire to Buy"}<ArrowRight size={15}/></a>) : <><a className={styles.primaryButton} href={unitWhatsappLink(unit)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/>Ask about this {isStandalone ? "property" : "unit"}<ArrowRight size={15}/></a><a className={styles.outlineButton} href={unitWhatsappLink(unit)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/>Chat on WhatsApp</a></>}
                <PropertyDetailActions propertyId={unit.id} title={displayTitle} shareUrl={`/properties/${unit.slug}`} />
                {sellerInfo && <div className="mt-5"><SellerCard seller={sellerInfo} propertyTitle={displayTitle} /></div>}
                <PropertyViewTracker propertyId={unit.id} />
                {unit.video && <a className={styles.tourLink} href="#property-tour">Watch Property Tour<ArrowRight size={15}/></a>}
            </div>
        </div></section>
        <div className="rh-container">
            {isStandalone && (unit.description || detailEntries.length > 0 || (unit.amenities && unit.amenities.length > 0)) && <section className={styles.plans}>
                {unit.description && <div className="mb-6"><p className={styles.eyebrow}>Property Description</p><h2>About this property.</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#68727a]">{unit.description}</p></div>}
                {detailEntries.length > 0 && <div className="mb-6"><p className={styles.eyebrow}>Specifications</p><dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{detailEntries.map(([k, v]) => <div key={k} className="rounded-xl border border-[#061827]/12 bg-white px-4 py-3"><dt className="text-[11px] font-semibold uppercase tracking-wider text-[#68727a]">{formatDetailKey(k)}</dt><dd className="mt-1 text-sm font-semibold text-[#061827]">{formatDetailVal(v)}</dd></div>)}</dl></div>}
                {unit.amenities && unit.amenities.length > 0 && <div><p className={styles.eyebrow}>Features & Amenities</p><div className="mt-3 flex flex-wrap gap-2">{unit.amenities.map((a) => <span key={a} className="rounded-full border border-[#061827]/15 bg-[#f8f6f1] px-3.5 py-1.5 text-xs font-semibold text-[#061827]">{a}</span>)}</div></div>}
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
            <section className={styles.highlights}><div className={styles.sectionHead}><div><p className={styles.eyebrow}>Why This {isStandalone ? "Property" : "Unit"} Stands Out</p><h2>{unit.type === "apartment" ? "A smart choice for modern living." : "A smart space for your next move."}</h2></div><p>Explore this {categoryDisplay.toLowerCase()} at {project.name}, with current listing and project information.</p></div>{latestInventory && <p className={styles.inventoryNote}>Prices and availability are based on the latest information supplied by the property owner/developer and may change. Contact SAFIZMARKETING for current details. <a href={unit.source} target="_blank" rel="noopener noreferrer">View latest inventory sheet</a></p>}<div className={styles.highlightGrid}>{highlights.map((item) => <div key={item.title}><span className={styles.iconCircle}><item.icon /></span><div><h3>{item.title}</h3><p>{item.copy}</p></div></div>)}</div></section>
        </div>
        {related.length > 0 && <section className={styles.related}><div className="rh-container"><div className={styles.sectionHead}><div><p className={styles.eyebrow}>In the Same Project</p><h2>Other spaces to consider.</h2></div><Link href={`/properties?project=${project.id}`}>View all units in {project.name}<ArrowRight size={15} /></Link></div><div className={styles.relatedGrid}>{related.map((item) => <article key={item.id}><Link className={styles.relatedPhoto} href={`/properties/${item.slug}`}><Image src={item.images?.[0]?.src ?? project.cover.src} alt={item.images?.[0]?.alt ?? project.cover.alt} fill sizes="(min-width: 1000px) 29vw, 90vw" className="object-cover" /><span>{unitTypeLabel(item)}</span></Link><div className={styles.relatedBody}>{latestInventory && <ListingBadges unit={item}/>}<h3><Link href={`/properties/${item.slug}`}>{item.unitNumber}</Link></h3><p>{project.name} · {item.floor} floor</p><p className={styles.meta}><MapPin size={12} />{project.address}</p><div className={styles.relatedPrice}><span><Ruler size={13} />{unitSizeLabel(item)}</span><strong>{formatPkr(item.price)}</strong></div><div className={styles.relatedActions}><Link href={`/properties/${item.slug}`}>View details<ArrowUpRight size={13} /></Link><a href={unitWhatsappLink(item)} target="_blank" rel="noopener noreferrer"><MessageCircle size={14} />WhatsApp</a></div></div></article>)}</div></div></section>}
        <section className={styles.help}><div className="rh-container"><div><p className={styles.eyebrow}>Have Questions?</p><h2>Need help deciding?</h2><p>Our team is here to help you with unit details, availability and payment plan information.</p></div><div className={styles.helpActions}>{latestInventory ? listingPurposes(unit).map(purpose => <a key={purpose} className={purpose === "rent" ? styles.outlineButton : styles.primaryButton} href={unitWhatsappLink(unit,purpose)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/>{purpose === "rent" ? "Enquire to Rent" : "Enquire to Buy"}</a>) : <a className={styles.primaryButton} href={unitWhatsappLink(unit)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/>Chat on WhatsApp</a>}<a className={styles.outlineButton} href={contact.phoneHref}><Phone size={17} />Contact us</a></div></div></section>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Properties", path: "/properties" }, { name: isStandalone ? displayTitle : `${unit.unitNumber} · ${project.name}`, path: `/properties/${unit.slug}` }]))} />
    </div>;
}
