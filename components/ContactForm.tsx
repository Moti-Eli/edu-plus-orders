"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ContactInfo } from "@/lib/types";
import { SUPPLIER } from "@/lib/constants";
import styles from "./ContactForm.module.css";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldDef = {
  key: keyof ContactInfo;
  label: string;
  type: string;
  autoComplete?: string;
  full?: boolean; // תופס שורה מלאה ברשת
};

// פרטי בית הספר — כל השדות אופציונליים
const SCHOOL_FIELDS: FieldDef[] = [
  { key: "schoolName", label: "שם בית ספר", type: "text", autoComplete: "organization", full: true },
  { key: "city", label: "עיר", type: "text", autoComplete: "address-level2" },
  { key: "managerName", label: "שם המנהל/ת", type: "text" },
];

// פרטי איש קשר — phone ו-email חובה
const CONTACT_FIELDS: FieldDef[] = [
  { key: "contactName", label: "איש קשר", type: "text", autoComplete: "name" },
  { key: "role", label: "תפקיד", type: "text" },
  { key: "phone", label: "טלפון", type: "tel", autoComplete: "tel" },
  { key: "email", label: "מייל", type: "email", autoComplete: "email" },
];

// שגיאת ולידציה לשדה ("" = תקין). רק phone ו-email נבדקים/חובה.
export function fieldError(key: keyof ContactInfo, raw: string): string {
  const v = (raw ?? "").trim();
  if (key === "phone") {
    if (!v) return "יש להזין טלפון";
    // קבל מספר מקומי (052-2455209) ובינלאומי (+972527634168)
    const cleaned = v.replace(/[\s-]/g, "");
    if (!/^\+?\d{9,15}$/.test(cleaned)) return "מספר טלפון לא תקין";
  }
  if (key === "email") {
    if (!v) return "יש להזין מייל";
    if (!EMAIL_RE.test(v)) return "כתובת מייל לא תקינה";
  }
  return "";
}

export function isContactValid(value: ContactInfo): boolean {
  return !fieldError("phone", value.phone) && !fieldError("email", value.email);
}

export default function ContactForm({
  value,
  onChange,
  onBack,
  onContinue,
}: {
  value: ContactInfo;
  onChange: (field: keyof ContactInfo, val: string) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const allValid = isContactValid(value);

  const markTouched = (key: keyof ContactInfo) =>
    setTouched((t) => ({ ...t, [key]: true }));

  const renderField = (f: FieldDef) => {
    const err = fieldError(f.key, value[f.key]);
    const showErr = touched[f.key] && !!err;
    return (
      <div
        key={f.key}
        className={styles.field}
        data-full={f.full || undefined}
      >
        <label className={styles.label} htmlFor={`cf-${f.key}`}>
          {f.label}
        </label>
        <input
          id={`cf-${f.key}`}
          className={styles.input}
          data-invalid={showErr || undefined}
          type={f.type}
          inputMode={f.type === "tel" ? "tel" : undefined}
          autoComplete={f.autoComplete}
          value={value[f.key]}
          onChange={(e) => onChange(f.key, e.target.value)}
          onBlur={() => markTouched(f.key)}
          aria-invalid={showErr || undefined}
          aria-describedby={showErr ? `cf-${f.key}-err` : undefined}
        />
        {showErr && (
          <span id={`cf-${f.key}-err`} className={styles.error}>
            {err}
          </span>
        )}
      </div>
    );
  };

  return (
    <section className={styles.screen}>
      <div className={styles.scrollArea}>
        <header className={styles.head}>
          <h2 className={styles.title}>פרטי קשר</h2>
          <p className={styles.subtitle}>
            נשתמש בפרטים אלה כדי לשלוח אליכם את הצעת המחיר
          </p>
        </header>

        {/* בלוק א' — פרטי הספק (תצוגה בלבד) */}
        <div className={styles.block}>
          <h3 className={styles.blockTitle}>פרטי הספק</h3>
          <div className={styles.supplier}>
            <span className={styles.supplierName}>{SUPPLIER.name}</span>
            <span className={styles.supplierId}>ח.פ. {SUPPLIER.companyId}</span>
          </div>
        </div>

        {/* בלוק ב' — פרטי בית הספר */}
        <div className={styles.block}>
          <h3 className={styles.blockTitle}>פרטי בית הספר</h3>
          <div className={styles.form}>{SCHOOL_FIELDS.map(renderField)}</div>
        </div>

        {/* בלוק ג' — פרטי איש קשר */}
        <div className={styles.block}>
          <h3 className={styles.blockTitle}>פרטי איש קשר</h3>
          <div className={styles.form}>{CONTACT_FIELDS.map(renderField)}</div>
        </div>
      </div>

      {/* אזור תחתון קבוע — RTL: "הבא" בימין, "הקודם" בשמאל */}
      <div className={styles.bottomBar}>
        <div className={styles.bottomInner}>
          <button
            type="button"
            className={styles.nextBtn}
            disabled={!allValid}
            onClick={onContinue}
          >
            הבא
            <ArrowLeft className={styles.btnIcon} aria-hidden="true" />
          </button>
          <button type="button" className={styles.backBtn} onClick={onBack}>
            <ArrowRight className={styles.btnIcon} aria-hidden="true" />
            הקודם
          </button>
        </div>
        {!allValid && (
          <p className={styles.navHint}>
            יש למלא טלפון ומייל תקינים כדי להמשיך
          </p>
        )}
      </div>
    </section>
  );
}
