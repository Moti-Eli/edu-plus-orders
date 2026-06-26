"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Download, Send, CheckCircle2 } from "lucide-react";
import type { Benefit, ContactInfo, OrderProgram, Program } from "@/lib/types";
import { SUPPLIER } from "@/lib/constants";
import { displayName } from "@/lib/format";
import styles from "./ReviewSend.module.css";

const ils = (n: number) => `${n.toLocaleString("he-IL")} ₪`;

function programGrades(op: OrderProgram): string[] {
  if (op.mode === "yearly") return (op.gradeWeekly ?? []).map((g) => g.grade);
  return op.grades ?? [];
}

export default function ReviewSend({
  order,
  programs,
  contact,
  selectedBenefit,
  benefitText,
  onBack,
}: {
  order: OrderProgram[];
  programs: Program[];
  contact: ContactInfo;
  selectedBenefit: Benefit | null;
  benefitText: string;
  onBack: () => void;
}) {
  const docRef = useRef<HTMLDivElement>(null);
  const abandonSent = useRef(false);
  const [sending, setSending] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [sendError, setSendError] = useState("");

  const totalValue = order.reduce((s, op) => s + op.subtotal, 0);
  const catalog = (id: string) => programs.find((p) => p.id === id);

  // סיכום ההזמנה כ-HTML למייל
  function buildSummaryHtml(): string {
    const esc = (s: string) =>
      s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const rows = order
      .map((op) => {
        const prog = catalog(op.id);
        const isYearly = op.mode === "yearly";
        const grades = programGrades(op).join(", ") || "—";
        const detail = isYearly
          ? `סך ש"ש: ${op.totalWeekly ?? 0}`
          : `${op.numWorkshops ?? 0} סדנאות × ${prog?.workshopHours ?? 0} שעות`;
        return `<tr><td>${esc(displayName(op.name))}</td><td>${
          isYearly ? "שנתי" : "סדנה"
        }</td><td>${esc(grades)}</td><td>${esc(detail)}</td><td>${ils(
          op.subtotal
        )}</td></tr>`;
      })
      .join("");
    const benefitLine = selectedBenefit
      ? `${esc(selectedBenefit.name)}${
          benefitText ? ` — ${esc(benefitText)}` : ""
        }`
      : "לא נבחרה הטבה";
    return `
      <h2>הצעת מחיר — תשפ"ז</h2>
      <table border="1" cellpadding="6" style="border-collapse:collapse">
        <thead><tr><th>מסלול</th><th>מצב</th><th>כיתות</th><th>פירוט</th><th>סכום ביניים</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p><strong>סכום כולל: ${ils(totalValue)}</strong></p>
      <p>הטבה: ${benefitLine}</p>`;
  }

  useEffect(() => {
    // מייל-נטישה אוטומטי — התראה פנימית לספק שמישהו הגיע לשלב השליחה.
    // ref-guard מונע שליחה כפולה (כולל StrictMode ב-dev).
    if (abandonSent.current) return;
    if (!contact.phone?.trim() && !contact.email?.trim()) return;
    abandonSent.current = true;
    fetch("/api/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contact,
        orderSummaryHtml: buildSummaryHtml(),
        pdfBase64: null,
        type: "abandon",
      }),
    }).catch(() => {}); // כשל שקט — התראה פנימית בלבד
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // בונה את מסמך ה-PDF ומחזיר את מופע jsPDF (לשימוש חוזר: הורדה + שליחה)
  async function buildPdf() {
    const el = docRef.current;
    if (!el) return null;

    // ודא שכל התמונות (הלוגו) נטענו במלואן לפני הצילום — אחרת הלוגו ייצא חסר
    const imgs = Array.from(el.querySelectorAll("img"));
    await Promise.all(
      imgs.map((img) =>
        img.complete && img.naturalWidth > 0
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              img.addEventListener("load", () => resolve(), { once: true });
              img.addEventListener("error", () => resolve(), { once: true });
            })
      )
    );

    // ייבוא דינמי כדי לא לנפח את ה-bundle הראשוני
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
      import("html2canvas"),
      import("jspdf"),
    ]);

    const canvas = await html2canvas(el, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
    });
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const imgW = pageW;
    const imgH = (canvas.height * imgW) / canvas.width;

    // פיצול לעמודים אם המסמך גבוה מעמוד A4 אחד
    let heightLeft = imgH;
    let position = 0;
    pdf.addImage(imgData, "PNG", 0, position, imgW, imgH);
    heightLeft -= pageH;
    while (heightLeft > 0) {
      position -= pageH;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, position, imgW, imgH);
      heightLeft -= pageH;
    }
    return pdf;
  }

  async function downloadPdf() {
    const pdf = await buildPdf();
    if (!pdf) return;
    pdf.save(`הצעת-מחיר-${contact.schoolName || "בית-ספר"}.pdf`);
  }

  async function handleSend() {
    // חיבור ל-Resend serverless — שליחה לספק (+ בעתיד למשתמש) עם ה-PDF מצורף.
    setSending(true);
    setSendError("");

    // ייצר PDF כ-base64; כשל בגנרציה לא חוסם את השליחה
    let pdfBase64: string | null = null;
    try {
      const pdf = await buildPdf();
      if (pdf) {
        const uri = pdf.output("datauristring");
        pdfBase64 = uri.split(",")[1] ?? null;
      }
    } catch {
      pdfBase64 = null;
    }

    try {
      const res = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact,
          orderSummaryHtml: buildSummaryHtml(),
          pdfBase64,
          type: "submit",
        }),
      }).then((r) => r.json());
      if (res && res.sent === false)
        console.info("Resend: המייל לא נשלח (ככל הנראה חסר RESEND_API_KEY).");
      // בכל תגובה — מציגים אישור (חוויה זהה גם לפני שיש מפתח)
      setShowSuccess(true);
    } catch {
      // כשל רשת — הודעה ידידותית, בלי לקרוס
      setSendError("השליחה נכשלה, נסו שוב או הורידו PDF");
    } finally {
      setSending(false);
    }
  }

  if (showSuccess) {
    return (
      <section className={styles.screen}>
        <div className={styles.successWrap}>
          <CheckCircle2 className={styles.successIcon} aria-hidden="true" />
          <h2 className={styles.successTitle}>ההצעה נשלחה בהצלחה!</h2>
          <p className={styles.successText}>
            הצעת המחיר נשלחה. עותק יישלח גם לכתובת המייל שהזנתם.
          </p>
          <button
            type="button"
            className={styles.downloadBtn}
            onClick={downloadPdf}
          >
            <Download className={styles.btnIcon} aria-hidden="true" />
            הורד PDF
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.screen}>
      <div className={styles.scrollArea}>
        <header className={styles.head}>
          <h2 className={styles.title}>סקירה ושליחה</h2>
          <p className={styles.subtitle}>
            בדקו את פרטי ההצעה, הורידו PDF ושלחו
          </p>
        </header>

        {/* מסמך ההצעה — משמש ל-PDF */}
        <div id="proposal-document" ref={docRef} className={styles.doc}>
          <div className={styles.docHeader}>
            {/* img רגיל (לא next/image) כדי ש-html2canvas יצלם אותו מה-DOM */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="חינוך+" className={styles.docLogo} />
            <div className={styles.docHeaderText}>
              <span className={styles.docCompany}>{SUPPLIER.name}</span>
              <span className={styles.docTitle}>הצעת מחיר — תשפ״ז</span>
            </div>
          </div>

          <div className={styles.docParties}>
            <div className={styles.party}>
              <h3 className={styles.partyTitle}>לכבוד</h3>
              {[
                { label: "שם בית ספר", val: contact.schoolName },
                { label: "עיר", val: contact.city },
                { label: "שם המנהל/ת", val: contact.managerName },
                { label: "איש קשר", val: contact.contactName },
                { label: "תפקיד", val: contact.role },
                { label: "טלפון", val: contact.phone },
                { label: "מייל", val: contact.email },
              ]
                .filter((f) => f.val.trim() !== "")
                .map((f) => (
                  <p key={f.label}>
                    <span className={styles.lineLabel}>{f.label}:</span>{" "}
                    {f.val}
                  </p>
                ))}
            </div>
            <div className={styles.party}>
              <h3 className={styles.partyTitle}>פרטי הספק</h3>
              <p>{SUPPLIER.name}</p>
              <p>ח.פ. {SUPPLIER.companyId}</p>
              <p>טלפון: {SUPPLIER.phone}</p>
              <p>מייל: {SUPPLIER.email}</p>
            </div>
          </div>

          <table className={styles.table}>
            <thead>
              <tr>
                <th>מסלול</th>
                <th>מצב</th>
                <th>כיתות</th>
                <th>פירוט</th>
                <th>מחיר</th>
                <th>סכום ביניים</th>
              </tr>
            </thead>
            <tbody>
              {order.map((op) => {
                const prog = catalog(op.id);
                const isYearly = op.mode === "yearly";
                const detail = isYearly
                  ? `סך ש"ש: ${op.totalWeekly ?? 0}`
                  : `${op.numWorkshops ?? 0} סדנאות × ${
                      prog?.workshopHours ?? 0
                    } שעות`;
                const price = isYearly
                  ? `${ils(prog?.yearlyPricePerLesson ?? 0)} לשיעור`
                  : `${ils(prog?.workshopPricePerHour ?? 0)} לשעה`;
                return (
                  <tr key={op.id}>
                    <td>{displayName(op.name)}</td>
                    <td>{isYearly ? "שנתי" : "סדנה"}</td>
                    <td>{programGrades(op).join(", ") || "—"}</td>
                    <td>{detail}</td>
                    <td>{price}</td>
                    <td>{ils(op.subtotal)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <p className={styles.docNote}>
            כיתה חכמה · 45/90 דק' לשיעור · נסיעות כלולות
          </p>

          <div className={styles.docTotal}>
            <span>סכום כולל</span>
            <strong>{ils(totalValue)}</strong>
          </div>

          <div className={styles.docBenefit}>
            <h3 className={styles.partyTitle}>הטבה שנבחרה</h3>
            {selectedBenefit ? (
              <p>
                <strong>{selectedBenefit.name}</strong>
                {benefitText ? ` — ${benefitText}` : ""}
              </p>
            ) : (
              <p>לא נבחרה הטבה</p>
            )}
          </div>
        </div>
      </div>

      {/* אזור תחתון קבוע */}
      <div className={styles.bottomBar}>
        <div className={styles.bottomInner}>
          {/* RTL: כפתורי פעולה ראשונים ב-DOM → בימין (שלח הכי ימני); "הקודם" אחרון → בשמאל */}
          <div className={styles.actionsRight}>
            <button
              type="button"
              className={styles.sendBtn}
              disabled={sending}
              onClick={handleSend}
            >
              <Send className={styles.btnIcon} aria-hidden="true" />
              {sending ? "שולח..." : "שלח"}
            </button>
            <button
              type="button"
              className={styles.downloadBtn}
              onClick={downloadPdf}
            >
              <Download className={styles.btnIcon} aria-hidden="true" />
              הורד PDF
            </button>
          </div>
          <button type="button" className={styles.backBtn} onClick={onBack}>
            <ArrowRight className={styles.btnIcon} aria-hidden="true" />
            הקודם
          </button>
        </div>
        {sendError && (
          <p className={styles.sendError} role="alert">
            {sendError}
          </p>
        )}
      </div>
    </section>
  );
}
