import { NextResponse } from "next/server";
import { Resend } from "resend";
import type { ContactInfo } from "@/lib/types";

interface SendPayload {
  contact: ContactInfo;
  orderSummaryHtml: string;
  pdfBase64: string | null;
  type: "submit" | "abandon";
}

// בריחה בסיסית מתווי HTML עבור שדות שמולאו ע"י המשתמש
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function contactBlock(c: ContactInfo): string {
  const row = (label: string, val?: string) =>
    val && val.trim() ? `<li>${label}: ${escapeHtml(val)}</li>` : "";
  return `
    <h3>פרטי קשר</h3>
    <ul>
      ${row("שם בית ספר", c?.schoolName)}
      ${row("עיר", c?.city)}
      ${row("שם המנהל/ת", c?.managerName)}
      ${row("איש קשר", c?.contactName)}
      ${row("תפקיד", c?.role)}
      ${row("טלפון", c?.phone)}
      ${row("מייל", c?.email)}
    </ul>`;
}

export async function POST(req: Request) {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    const notify = process.env.NOTIFY_EMAIL;

    // fallback בטוח — בלי מפתח/נמען האתר עובד אך לא שולח מייל
    if (!apiKey || !notify) {
      return NextResponse.json({ ok: true, sent: false, reason: "no-api-key" });
    }

    const body = (await req.json()) as SendPayload;
    const { contact, orderSummaryHtml, pdfBase64, type } = body;
    const schoolName = contact?.schoolName?.trim() || "בית ספר";

    const html = `<div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.6">${
      orderSummaryHtml || ""
    }${contactBlock(contact)}</div>`;

    const resend = new Resend(apiKey);
    // TODO: החלף לכתובת בדומיין מאומת כשיהיה (למשל office@edu-plus.co.il)
    const from = "חינוך+ <onboarding@resend.dev>";

    if (type === "abandon") {
      // התראה פנימית בלבד — בלי PDF
      await resend.emails.send({
        from,
        to: notify,
        subject: `מישהו הגיע לשלב השליחה (לא שלח עדיין) — ${schoolName}`,
        html,
      });
    } else {
      // type === 'submit'
      // שליחה למשתמש (בית הספר) דורשת דומיין מאומת ב-Resend — כרגע onboarding@resend.dev
      // שולח רק ל-NOTIFY_EMAIL. כשיאומת דומיין, הוסף נמען נוסף: contact.email.
      const attachments =
        pdfBase64 && pdfBase64.length
          ? [{ filename: "הצעת-מחיר.pdf", content: pdfBase64 }]
          : undefined;
      await resend.emails.send({
        from,
        to: notify,
        subject: `הצעת מחיר חדשה — ${schoolName}`,
        html,
        attachments,
      });
    }

    return NextResponse.json({ ok: true, sent: true });
  } catch (err) {
    // אל תחשוף את המפתח — הודעה כללית בלבד, סטטוס 200 כדי לא להפיל את ה-UI
    const message = err instanceof Error ? err.message : "send-failed";
    return NextResponse.json({ ok: false, error: message });
  }
}
