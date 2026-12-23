import "server-only";
import { Resend } from "resend";

const DEFAULT_FROM = "SAFIZ MARKETING <support@safizmarketing.com>";
const DEFAULT_ADMIN = "support@safizmarketing.com";

function getResendClient() {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) return null;
    return new Resend(apiKey);
}

function getFromEmail() {
    return process.env.RESEND_FROM_EMAIL || DEFAULT_FROM;
}

export function getAdminEmail() {
    return process.env.ADMIN_NOTIFICATION_EMAIL || DEFAULT_ADMIN;
}

function escapeHtml(value: string) {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function wrapEmailLayout(title: string, bodyHtml: string, cta?: { label: string; href: string }) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.safizmarketing.com";
    return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#f4f1ea;font-family:Manrope,Arial,sans-serif;color:#061827;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border:1px solid #e4dccd;border-radius:14px;overflow:hidden;">
          <tr>
            <td style="background:#061827;padding:28px 32px;border-bottom:3px solid #c3a77a;">
              <div style="font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#d8c09a;font-weight:700;">SAFIZ MARKETING</div>
              <h1 style="margin:10px 0 0;font-size:22px;font-weight:600;color:#f8f6f1;line-height:1.3;">${escapeHtml(title)}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;font-size:14px;line-height:1.75;color:#2c3a45;">
              ${bodyHtml}
              ${
                  cta
                      ? `<div style="margin-top:28px;">
                  <a href="${escapeHtml(cta.href)}" style="display:inline-block;background:#c3a77a;color:#061827;text-decoration:none;padding:13px 26px;border-radius:8px;font-weight:700;font-size:13px;letter-spacing:0.04em;">${escapeHtml(cta.label)} →</a>
                </div>`
                      : ""
              }
            </td>
          </tr>
          <tr>
            <td style="background:#f8f6f1;padding:20px 32px;border-top:1px solid #ebe3d4;font-size:11px;color:#68727a;line-height:1.6;">
              <strong style="color:#061827;">SAFIZ MARKETING</strong> · Real Estate Marketplace<br />
              Office 6, 2nd Floor United Plaza, Fazal Haq Road, Blue Area, Islamabad<br />
              <a href="mailto:support@safizmarketing.com" style="color:#8b7654;text-decoration:none;">support@safizmarketing.com</a> · <a href="${escapeHtml(siteUrl)}" style="color:#8b7654;text-decoration:none;">www.safizmarketing.com</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendEmail(params: {
    to: string | string[];
    subject: string;
    title: string;
    html: string;
    replyTo?: string;
    cta?: { label: string; href: string };
}) {
    const resend = getResendClient();
    if (!resend) {
        console.info("[Resend] RESEND_API_KEY not configured; skipping email:", params.subject, params.to);
        return { sent: false, reason: "missing_api_key" as const };
    }

    try {
        const result = await resend.emails.send({
            from: getFromEmail(),
            to: params.to,
            subject: params.subject,
            replyTo: params.replyTo || getAdminEmail(),
            html: wrapEmailLayout(params.title, params.html, params.cta),
        });
        if (result.error) {
            console.error("[Resend] Email error:", result.error);
            return { sent: false, reason: "api_error" as const, error: result.error.message };
        }
        return { sent: true, id: result.data?.id };
    } catch (err) {
        console.error("[Resend] Failed to send email:", err);
        return { sent: false, reason: "exception" as const };
    }
}

export async function sendWelcomeEmail(to: string, name: string, role: string) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.safizmarketing.com";
    const isSeller = role === "seller";
    return sendEmail({
        to,
        subject: "Welcome to SAFIZ MARKETING!",
        title: `Welcome, ${name || "Valued Member"}!`,
        html: `
          <p>Hello <strong>${escapeHtml(name || "Member")}</strong>,</p>
          <p>Your <strong>SAFIZ MARKETING</strong> account (${isSeller ? "Property Owner / Seller" : "Buyer"}) has been created successfully.</p>
          <p>${
              isSeller
                  ? "You can now list properties from your Seller Dashboard, reply to buyer messages, and upgrade to the Pro or Business package anytime."
                  : "You can now save your favourite properties, share listings, and connect directly with sellers through messaging."
          }</p>
        `,
        cta: {
            label: isSeller ? "Open Seller Dashboard" : "Explore Properties",
            href: `${siteUrl}${isSeller ? "/dashboard" : "/properties"}`,
        },
    });
}

export async function sendMessageNotification(params: {
    recipientEmail: string;
    recipientName: string;
    senderName: string;
    subject: string;
    messageBody: string;
    conversationId: string;
    isAdminCopy?: boolean;
}) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.safizmarketing.com";
    const portalPath = params.isAdminCopy ? "/admin?tab=messages" : "/dashboard?tab=messages";
    return sendEmail({
        to: params.recipientEmail,
        subject: params.isAdminCopy
            ? `[Admin Monitor] New Message: ${params.subject}`
            : `New message on SAFIZ MARKETING: ${params.subject}`,
        title: params.isAdminCopy ? "New Buyer–Seller Message" : "You Have a New Message",
        html: `
          <p>Hi <strong>${escapeHtml(params.recipientName || "there")}</strong>,</p>
          <p><strong>${escapeHtml(params.senderName)}</strong> sent a message regarding <strong>${escapeHtml(params.subject)}</strong>:</p>
          <blockquote style="margin:18px 0;padding:14px 18px;background:#f8f6f1;border-left:3px solid #c3a77a;border-radius:4px;color:#061827;">
            ${escapeHtml(params.messageBody).replace(/\n/g, "<br />")}
          </blockquote>
          <p style="font-size:12px;color:#68727a;">Conversation ID: ${escapeHtml(params.conversationId)}</p>
        `,
        cta: {
            label: params.isAdminCopy ? "View in Admin Portal" : "Reply in Portal",
            href: `${siteUrl}${portalPath}`,
        },
    });
}

export async function sendListingCreatedEmail(params: {
    sellerEmail: string;
    sellerName: string;
    title: string;
    category: string;
    city: string;
    slug: string;
}) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.safizmarketing.com";
    await Promise.allSettled([
        sendEmail({
            to: params.sellerEmail,
            subject: `Listing Published: ${params.title}`,
            title: "Your Property Listing Is Live!",
            html: `
              <p>Hello <strong>${escapeHtml(params.sellerName)}</strong>,</p>
              <p>Your property <strong>${escapeHtml(params.title)}</strong> (${escapeHtml(params.category)} · ${escapeHtml(params.city)}) is now live on SAFIZ MARKETING.</p>
              <p>Buyers can now view your listing and send you direct messages.</p>
            `,
            cta: {
                label: "View Listing",
                href: `${siteUrl}/properties/${params.slug}`,
            },
        }),
        sendEmail({
            to: getAdminEmail(),
            subject: `[Admin] New Listing: ${params.title}`,
            title: "New Seller Listing Added",
            html: `
              <p><strong>Seller:</strong> ${escapeHtml(params.sellerName)} (${escapeHtml(params.sellerEmail)})</p>
              <p><strong>Title:</strong> ${escapeHtml(params.title)}</p>
              <p><strong>Category:</strong> ${escapeHtml(params.category)}</p>
              <p><strong>City:</strong> ${escapeHtml(params.city)}</p>
            `,
            cta: {
                label: "Manage in Admin Portal",
                href: `${siteUrl}/admin?tab=properties`,
            },
        }),
    ]);
}

export async function sendPackageRequestEmail(params: {
    userEmail: string;
    userName: string;
    packageName: string;
    pricePkr: number;
    paymentMethod: string;
    paymentReference: string;
}) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.safizmarketing.com";
    await Promise.allSettled([
        sendEmail({
            to: params.userEmail,
            subject: `Package Request Received: ${params.packageName} (Rs ${params.pricePkr.toLocaleString("en-PK")}/mo)`,
            title: "Package Upgrade Request Received",
            html: `
              <p>Hello <strong>${escapeHtml(params.userName)}</strong>,</p>
              <p>We have received your request to upgrade to the <strong>${escapeHtml(params.packageName)}</strong> package (<strong>Rs ${params.pricePkr.toLocaleString("en-PK")} / month</strong>).</p>
              <p><strong>Payment Method:</strong> ${escapeHtml(params.paymentMethod)}<br /><strong>Reference:</strong> ${escapeHtml(params.paymentReference || "N/A")}</p>
              <p>Our team will verify your payment and activate your plan shortly.</p>
            `,
            cta: {
                label: "View Billing Status",
                href: `${siteUrl}/dashboard?tab=billing`,
            },
        }),
        sendEmail({
            to: getAdminEmail(),
            subject: `[Admin] Package Upgrade: ${params.packageName} — ${params.userName}`,
            title: "New Package Upgrade Request",
            html: `
              <p><strong>User:</strong> ${escapeHtml(params.userName)} (${escapeHtml(params.userEmail)})</p>
              <p><strong>Plan:</strong> ${escapeHtml(params.packageName)} (Rs ${params.pricePkr.toLocaleString("en-PK")}/month)</p>
              <p><strong>Payment Method:</strong> ${escapeHtml(params.paymentMethod)}</p>
              <p><strong>Reference:</strong> ${escapeHtml(params.paymentReference || "Not provided")}</p>
            `,
            cta: {
                label: "Approve in Admin Portal",
                href: `${siteUrl}/admin?tab=packages`,
            },
        }),
    ]);
}

export async function sendPackageApprovedEmail(params: {
    userEmail: string;
    userName: string;
    packageName: string;
    expiresAt?: string | null;
}) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.safizmarketing.com";
    return sendEmail({
        to: params.userEmail,
        subject: `Your ${params.packageName} Package Is Now Active!`,
        title: `${params.packageName} Plan Activated`,
        html: `
          <p>Hello <strong>${escapeHtml(params.userName)}</strong>,</p>
          <p>Congratulations! Your <strong>${escapeHtml(params.packageName)}</strong> package is now active.</p>
          ${params.expiresAt ? `<p><strong>Valid Until:</strong> ${escapeHtml(new Date(params.expiresAt).toLocaleDateString("en-PK", { dateStyle: "long" }))}</p>` : ""}
          <p>You can now enjoy your upgraded limits and features in your Seller Dashboard.</p>
        `,
        cta: {
            label: "Open Seller Dashboard",
            href: `${siteUrl}/dashboard`,
        },
    });
}

export async function sendListingStatusEmail(params: {
    sellerEmail: string;
    sellerName: string;
    title: string;
    slug: string;
    status: "published" | "rejected";
    reason?: string;
}) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.safizmarketing.com";
    const approved = params.status === "published";
    return sendEmail({
        to: params.sellerEmail,
        subject: approved
            ? `Listing Approved: ${params.title}`
            : `Action Needed: Listing Not Approved — ${params.title}`,
        title: approved ? "Your Property Listing Is Approved" : "Listing Review Update",
        html: approved
            ? `
              <p>Hello <strong>${escapeHtml(params.sellerName)}</strong>,</p>
              <p>Great news! Your property listing <strong>${escapeHtml(params.title)}</strong> has been reviewed and approved by the SAFIZ MARKETING team. It is now live for buyers.</p>
            `
            : `
              <p>Hello <strong>${escapeHtml(params.sellerName)}</strong>,</p>
              <p>Your property listing <strong>${escapeHtml(params.title)}</strong> could not be approved at this time.</p>
              ${params.reason ? `<blockquote style="margin:16px 0;padding:12px 16px;background:#fef2f2;border-left:3px solid #dc2626;color:#7f1d1d;">${escapeHtml(params.reason)}</blockquote>` : ""}
              <p>Please update the listing in your Seller Dashboard and resubmit.</p>
            `,
        cta: {
            label: approved ? "View Live Listing" : "Edit Listing in Dashboard",
            href: approved
                ? `${siteUrl}/properties/${params.slug}`
                : `${siteUrl}/dashboard/properties`,
        },
    });
}

export async function sendSubscriptionExpiryEmail(params: {
    userEmail: string;
    userName: string;
    packageName: string;
    expired: boolean;
    expiresAt: string;
}) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.safizmarketing.com";
    const formattedDate = new Date(params.expiresAt).toLocaleDateString("en-PK", {
        dateStyle: "long",
    });
    return sendEmail({
        to: params.userEmail,
        subject: params.expired
            ? `Your ${params.packageName} Plan Has Expired`
            : `Reminder: Your ${params.packageName} Plan Expires Soon`,
        title: params.expired ? "Subscription Expired" : "Subscription Renewal Reminder",
        html: params.expired
            ? `
              <p>Hello <strong>${escapeHtml(params.userName)}</strong>,</p>
              <p>Your <strong>${escapeHtml(params.packageName)}</strong> package expired on <strong>${escapeHtml(formattedDate)}</strong>. Your account has been moved to the Free Basic plan.</p>
              <p>Renew anytime to keep your upgraded listing limits and featured placement active.</p>
            `
            : `
              <p>Hello <strong>${escapeHtml(params.userName)}</strong>,</p>
              <p>This is a friendly reminder that your <strong>${escapeHtml(params.packageName)}</strong> package will expire on <strong>${escapeHtml(formattedDate)}</strong>.</p>
              <p>Renew before expiration to avoid any interruption to your active listings.</p>
            `,
        cta: {
            label: "Renew or Upgrade Plan",
            href: `${siteUrl}/packages`,
        },
    });
}
