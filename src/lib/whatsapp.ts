import { contact } from "@/lib/site";
import {
    getDeveloper,
    getProject,
    unitSizeLabel,
    unitTypeLabel,
} from "@/data/marketplace";
import type { Developer, ListingPurpose, Project, PropertyUnit } from "@/types/marketplace";
import { listingPurpose } from "@/lib/listings";
import { rahatHeightsLocation } from "@/data/rahat-heights-inventory";
export function whatsappLink(message: string) {
    return `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
export const GENERIC_WHATSAPP_MESSAGE =
    "Hello SAFIZ MARKETING, I would like help discovering properties from developers and owners on your platform.";
export const genericWhatsappLink = whatsappLink(GENERIC_WHATSAPP_MESSAGE);
export const advisorWhatsappLink = genericWhatsappLink;
export const calculatorWhatsappLink = whatsappLink(
    "Hello SAFIZ MARKETING, I have used your mortgage estimate calculator and would like help finding a property within my budget.",
);
export function projectWhatsappLink(project: Project) {
    const developerName = getDeveloper(project.developerId)?.name ?? "SAFIZ MARKETING";
    return whatsappLink(
        `Hello SAFIZ MARKETING, I would like more details about ${project.name}${project.id === "rahat-heights" ? `, ${rahatHeightsLocation}` : ""} by ${developerName}.`,
    );
}
export function developerWhatsappLink(developer: Developer) {
    return whatsappLink(
        `Hello SAFIZ MARKETING, I would like information about ${developer.name} projects listed on your platform.`,
    );
}
export function unitWhatsappLink(unit: PropertyUnit, purpose: ListingPurpose = listingPurpose(unit)) {
    if (unit.projectId === "rahat-heights") {
        const context = purpose === "rent"
            ? `I am interested in renting Unit ${unit.unitNumber} at Rahat Heights, ${rahatHeightsLocation}. Please share the current rent and viewing details.`
            : `I am interested in Unit ${unit.unitNumber} for sale at Rahat Heights, ${rahatHeightsLocation}. Please share the current details and availability.`;
        return whatsappLink(`Hello SAFIZMARKETING, ${context} Type: ${unitTypeLabel(unit)}.${unit.sizeSqFt != null ? ` Size: ${unitSizeLabel(unit)}.` : ""} Floor: ${unit.floor}.`);
    }
    if (unit.isStandalone) {
        const loc = [unit.area, unit.city].filter(Boolean).join(", ");
        const title = unit.title || unit.unitNumber;
        return whatsappLink(
            `Hello SAFIZ MARKETING, I am interested in "${title}"${loc ? ` in ${loc}` : ""} (${unit.category}). Please share more details and availability.`,
        );
    }
    const projectName = getProject(unit.projectId)?.name ?? unit.area ?? "SAFIZ MARKETING";
    return whatsappLink(
        `Hello SAFIZ MARKETING, I am interested in ${unit.unitNumber} (${unit.floor} floor), ${unitTypeLabel(unit)}, ${unitSizeLabel(unit)} at ${projectName}. Please confirm current availability and details.`,
    );
}
export const ownerWhatsappLink = whatsappLink(
    "Hello SAFIZ MARKETING, I would like to list my property/project on SAFIZ MARKETING.",
);
export function whatsappAriaLabel(context: string) {
    return `Chat with SAFIZ MARKETING on WhatsApp about ${context} (opens in a new tab)`;
}
