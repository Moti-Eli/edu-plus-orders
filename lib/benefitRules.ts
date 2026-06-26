// מנוע הטבות מבוסס-כללים: כל הטבה בודקת את ההזמנה ומחזירה unlocked + benefitText.
// אין מודל ניקוד. לשינוי תנאי — ערוך את evaluateBenefit.
// הכללים פשוטים בכוונה; ניתן לסבך בהמשך.
//
// קובץ זה טהור ונטול-fs — בטוח לשימוש גם ב-server וגם ב-client (מסך 3 מריץ אותו
// על ה-order הדינמי). קריאת קבצי ה-md (fs) נמצאת בנפרד ב-lib/benefits.ts.

import type { Benefit, BenefitState, OrderProgram } from "./types";

// סדר התצוגה המפורש של ההטבות
export const BENEFIT_ORDER = [
  "success-hours",
  "substitute-teacher",
  "eduplus-access",
  "ai-workshop",
  "science-day",
] as const;

// ---- עזרי order טהורים (ניתנים לשימוש client) ----

// סכום totalWeekly של כל המסלולים במצב שנתי
export function yearlyWeeklyTotal(order: OrderProgram[]): number {
  return order
    .filter((p) => p.mode === "yearly")
    .reduce((s, p) => s + (p.totalWeekly ?? 0), 0);
}

// סכום numWorkshops של כל המסלולים במצב סדנה
export function workshopCountTotal(order: OrderProgram[]): number {
  return order
    .filter((p) => p.mode === "workshop")
    .reduce((s, p) => s + (p.numWorkshops ?? 0), 0);
}

// האם יש מסלול שנתי (opt: excludeId כדי לא לספור מסלול מסוים)
export function hasYearly(
  order: OrderProgram[],
  opts?: { excludeId?: string }
): boolean {
  return order.some(
    (p) => p.mode === "yearly" && p.id !== opts?.excludeId
  );
}

// האם מסלול מסוים נבחר במצב שנתי
export function hasYearlyProgram(order: OrderProgram[], id: string): boolean {
  return order.some((p) => p.mode === "yearly" && p.id === id);
}

// ---- מנוע הכללים ----

export function evaluateBenefit(
  benefit: Benefit,
  order: OrderProgram[]
): BenefitState {
  const base = { benefit, benefitText: "", lockReason: "" };

  switch (benefit.id) {
    case "success-hours": {
      const hours = yearlyWeeklyTotal(order) * 1 + workshopCountTotal(order) * 2;
      return { ...base, unlocked: true, benefitText: `${hours} שעות תגבור` };
    }

    case "substitute-teacher":
      return { ...base, unlocked: true, benefitText: "3 שעות מורה מחליף" };

    case "eduplus-access": {
      const unlocked =
        hasYearlyProgram(order, "kef-plus") ||
        hasYearlyProgram(order, "dibur-plus");
      return {
        ...base,
        unlocked,
        benefitText: unlocked ? "גישה מלאה לאזור האישי" : "",
        lockReason: unlocked
          ? ""
          : "נפתח בבחירת כיף + או דיבור + במסלול שנתי",
      };
    }

    case "ai-workshop":
      return { ...base, unlocked: false, lockReason: "אינה זמינה כרגע" };

    case "science-day": {
      const unlocked = hasYearly(order, { excludeId: "physics-plus" });
      return {
        ...base,
        unlocked,
        benefitText: unlocked ? "יום שיא לשכבה אחת" : "",
        lockReason: unlocked
          ? ""
          : "נפתח בבחירת מסלול שנתי (לא פיזיקה)",
      };
    }

    default:
      return { ...base, unlocked: false, lockReason: "אינה זמינה כרגע" };
  }
}
