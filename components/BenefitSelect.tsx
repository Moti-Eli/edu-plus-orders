"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Lock,
  LockOpen,
} from "lucide-react";
import type { Benefit, OrderProgram } from "@/lib/types";
import { evaluateBenefit } from "@/lib/benefitRules";
import { benefitIcon } from "@/lib/benefitIcon";
import { displayName } from "@/lib/format";
import styles from "./BenefitSelect.module.css";

const ils = (n: number) => `${n.toLocaleString("he-IL")} ₪`;

function programGrades(op: OrderProgram): string[] {
  if (op.mode === "yearly") {
    return (op.gradeWeekly ?? []).map((g) => g.grade);
  }
  return op.grades ?? [];
}

export default function BenefitSelect({
  order,
  benefits,
  selectedBenefitId,
  onSelect,
  onBack,
  onContinue,
}: {
  order: OrderProgram[];
  benefits: Benefit[];
  selectedBenefitId: string | null;
  onSelect: (id: string) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  // הערכת ההטבות מול ההזמנה — client-side (order דינמי)
  const benefitStates = benefits.map((b) => evaluateBenefit(b, order));

  const totalValue = order.reduce((s, op) => s + op.subtotal, 0);

  // בחירת הטבה אופציונלית — תמיד אפשר להמשיך

  // הודעה זמנית בלחיצה על הטבה נעולה
  const [notice, setNotice] = useState<string>("");
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(t);
  }, [notice]);

  const handleClick = (id: string, unlocked: boolean) => {
    if (unlocked) {
      onSelect(id);
    } else {
      setNotice("ההזמנה שלך אינה עומדת בתנאים להטבה זו");
    }
  };

  return (
    <section className={styles.screen}>
      <div className={styles.scrollArea}>
        <header className={styles.head}>
          <h2 className={styles.title}>בחירת הטבה</h2>
          <p className={styles.subtitle}>
            בחרו הטבה אחת מתוך ההטבות הזמינות להזמנה שלכם
          </p>
        </header>

        {/* סיכום הזמנה */}
        <div className={styles.summary}>
          <h3 className={styles.summaryTitle}>סיכום ההזמנה</h3>
          <ul className={styles.summaryList}>
            {order.map((op) => (
              <li key={op.id} className={styles.summaryItem}>
                <div className={styles.summaryMain}>
                  <span className={styles.summaryName}>
                    {displayName(op.name)}
                  </span>
                  <span className={styles.summaryMode}>
                    {op.mode === "yearly" ? "מסלול שנתי" : "סדנה"}
                  </span>
                </div>
                <div className={styles.summaryMeta}>
                  <span>כיתות: {programGrades(op).join(", ") || "—"}</span>
                  {op.mode === "yearly" ? (
                    <span>סך שעות שבועיות: {op.totalWeekly ?? 0}</span>
                  ) : (
                    <span>מספר סדנאות: {op.numWorkshops ?? 0}</span>
                  )}
                </div>
                <span className={styles.summarySubtotal}>
                  {ils(op.subtotal)}
                </span>
              </li>
            ))}
          </ul>
          <div className={styles.summaryTotal}>
            <span>סכום כולל:</span>
            <strong>{ils(totalValue)}</strong>
          </div>
        </div>

        {/* הודעה זמנית */}
        {notice && (
          <div className={styles.notice} role="status">
            {notice}
          </div>
        )}

        {/* רשת הטבות */}
        <div className={styles.grid}>
          {benefitStates.map((state) => {
            const { benefit, unlocked, benefitText } = state;
            const Icon = benefitIcon(benefit.icon);
            const selected = unlocked && selectedBenefitId === benefit.id;

            return (
              <button
                key={benefit.id}
                type="button"
                className={styles.card}
                data-locked={!unlocked || undefined}
                data-selected={selected || undefined}
                aria-pressed={selected}
                aria-disabled={!unlocked}
                onClick={() => handleClick(benefit.id, unlocked)}
              >
                <div className={styles.cardTop}>
                  <span className={styles.lockBadge} aria-hidden="true">
                    {unlocked ? (
                      <LockOpen className={styles.lockIcon} />
                    ) : (
                      <Lock className={styles.lockIcon} />
                    )}
                  </span>
                  {selected && (
                    <span className={styles.selectedCheck} aria-hidden="true">
                      <Check className={styles.checkIcon} />
                    </span>
                  )}
                </div>

                <span className={styles.benefitIconAccent} aria-hidden="true">
                  <Icon className={styles.benefitIcon} />
                </span>

                <h4 className={styles.benefitName}>{benefit.name}</h4>
                <p className={styles.benefitSubtitle}>{benefit.subtitle}</p>

                {/* lockReason נשמר ב-BenefitState לשימוש עתידי — לא מוצג ב-UI */}
                {unlocked && (
                  <p className={styles.benefitText}>{benefitText}</p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* אזור תחתון קבוע */}
      <div className={styles.bottomBar}>
        <div className={styles.bottomInner}>
          {/* RTL: "הבא" ראשון ב-DOM → יושב בימין; "הקודם" אחרון → בשמאל */}
          <button
            type="button"
            className={styles.nextBtn}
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
      </div>
    </section>
  );
}
