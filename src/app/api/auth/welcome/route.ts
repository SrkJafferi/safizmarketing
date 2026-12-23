import { NextResponse } from "next/server";
import { sendWelcomeEmail } from "@/lib/email/resend";

export async function POST(request: Request) {
    try {
        const body = (await request.json()) as {
            email?: string;
            name?: string;
            role?: string;
        };
        if (!body.email) {
            return NextResponse.json({ ok: false }, { status: 400 });
        }
        await sendWelcomeEmail(body.email, body.name || "Member", body.role || "buyer");
        return NextResponse.json({ ok: true });
    } catch {
        return NextResponse.json({ ok: false }, { status: 500 });
    }
}
