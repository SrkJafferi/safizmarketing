import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getAdminEmail, sendEmail } from "@/lib/email/resend";

const inquirySchema = z.object({
    type: z.enum(["contact", "listing_enquiry", "newsletter", "property_enquiry"]).default("contact"),
    name: z.string().trim().max(120).optional().default(""),
    email: z.string().trim().email("Valid email required").optional().or(z.literal("")),
    phone: z.string().trim().max(40).optional().default(""),
    property_type: z.string().trim().max(80).optional().default(""),
    city: z.string().trim().max(80).optional().default(""),
    message: z.string().trim().max(3000).optional().default(""),
    metadata: z.record(z.string(), z.unknown()).optional().default({}),
});

export async function POST(request: Request) {
    let raw: unknown;
    try {
        raw = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
    }

    const parsed = inquirySchema.safeParse(raw);
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid enquiry." }, { status: 400 });
    }

    const input = parsed.data;
    const supabase = await createClient();

    const { data, error } = await supabase
        .from("property_inquiries")
        .insert({
            type: input.type,
            name: input.name || null,
            email: input.email || null,
            phone: input.phone || null,
            property_type: input.property_type || null,
            city: input.city || null,
            message: input.message || null,
            metadata: input.metadata,
        })
        .select("id")
        .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    sendEmail({
        to: getAdminEmail(),
        subject: `[SAFIZ ${input.type.toUpperCase()}] ${input.name || input.email || "New Lead"}`,
        title: `New ${input.type.replace("_", " ")} Received`,
        html: `
          <p><strong>Name:</strong> ${input.name || "—"}<br />
          <strong>Email:</strong> ${input.email || "—"}<br />
          <strong>Phone:</strong> ${input.phone || "—"}<br />
          <strong>Property Type:</strong> ${input.property_type || "—"}<br />
          <strong>City:</strong> ${input.city || "—"}</p>
          ${input.message ? `<p><strong>Message:</strong><br />${input.message}</p>` : ""}
        `,
        replyTo: input.email || undefined,
    }).catch(() => {});

    return NextResponse.json({ ok: true, id: data?.id }, { status: 201 });
}
