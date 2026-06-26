// מנוע הטבות מבוסס-כללים: כל הטבה בודקת את ההזמנה ומחזירה unlocked + benefitText.
// אין מודל ניקוד. לשינוי תנאי — ערוך את evaluateBenefit (בקובץ lib/benefitRules.ts).
// הכללים פשוטים בכוונה; ניתן לסבך בהמשך.
//
// קובץ זה (fs) קורא את תוכן ה-md בצד השרת בלבד — אל תייבא אותו ל-client.
// הלוגיקה הטהורה (evaluateBenefit + עזרים) נמצאת ב-lib/benefitRules.ts ובטוחה ללקוח.

import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { marked } from "marked";
import type { Benefit, BenefitIcon, BenefitState, OrderProgram } from "./types";
import { BENEFIT_ORDER, evaluateBenefit } from "./benefitRules";

export { BENEFIT_ORDER, evaluateBenefit } from "./benefitRules";

const BENEFITS_DIR = path.join(process.cwd(), "content", "benefits");

function parseBenefit(fileContents: string): Benefit {
  const { data, content } = matter(fileContents);
  const descriptionHtml = marked.parse(content.trim(), { async: false }) as string;

  return {
    id: data.id as string,
    name: data.name as string,
    subtitle: data.subtitle as string,
    icon: data.icon as BenefitIcon,
    descriptionHtml,
  };
}

// קורא את כל קבצי ה-md, ממיר את הגוף ל-HTML, וממיין לפי BENEFIT_ORDER.
export function getBenefits(): Benefit[] {
  const files = fs
    .readdirSync(BENEFITS_DIR)
    .filter((f) => f.endsWith(".md"));

  const benefits = files.map((file) =>
    parseBenefit(fs.readFileSync(path.join(BENEFITS_DIR, file), "utf8"))
  );

  const order = BENEFIT_ORDER as readonly string[];
  return benefits.sort((a, b) => {
    const ia = order.indexOf(a.id);
    const ib = order.indexOf(b.id);
    return (ia === -1 ? order.length : ia) - (ib === -1 ? order.length : ib);
  });
}

// סיכום מצב כל ההטבות מול הזמנה נתונה (server-side helper).
export function getBenefitsState(order: OrderProgram[]): {
  benefits: BenefitState[];
} {
  return { benefits: getBenefits().map((b) => evaluateBenefit(b, order)) };
}
