export type ProgramFormat = "yearly" | "workshop";

export interface Program {
  id: string;
  subject: string; // "מדעים" | "אנגלית"
  name: string; // שם מקורי כולל "פלוס"
  subtitle: string;
  gradesLabel: string; // טקסט בועה, למשל "כיתות א'–ד'"
  grades: string[]; // ["א'","ב'",...] לשימוש במסך 2
  format: ProgramFormat[];
  lessonMinutes: number;
  gefenId: string | null;
  points: number;
  descriptionHtml: string; // מומר מ-markdown
  acquire: string[]; // "מה הילדים ירכשו"

  // תמחור שנתי (null אם אין פורמט yearly):
  yearlyPricePerLesson: number | null;
  defaultWeeklyHours: number;

  // תמחור סדנה (null אם אין פורמט workshop):
  workshopHours: number | null; // מספר שעות/שיעורים בסדנה אחת
  workshopPricePerHour: number | null; // מחיר לשעה בסדנה
}

export interface OrderProgram {
  id: string;
  subject: string;
  name: string;
  mode: "yearly" | "workshop";
  // שנתי:
  gradeWeekly?: { grade: string; weeklyLessons: number }[];
  totalWeekly?: number;
  // סדנה:
  grades?: string[];
  numWorkshops?: number;
  // משותף:
  subtotal: number; // ₪
}

export interface Order {
  programs: OrderProgram[];
  totalValue: number;
}

export type BenefitIcon = "flask" | "ai" | "gamepad" | "teacher" | "growth";

export interface Benefit {
  id: string;
  name: string;
  subtitle: string;
  icon: BenefitIcon;
  descriptionHtml: string;
}

export interface BenefitState {
  benefit: Benefit;
  unlocked: boolean;
  benefitText: string; // התועלת המחושבת, או ריק כשנעול
  lockReason: string; // הסבר קצר מתי נפתח (להצגה על נעולות), ריק כשפתוח
}

export interface ContactInfo {
  schoolName: string;
  city: string;
  managerName: string; // שם המנהל/ת
  contactName: string;
  role: string; // תפקיד איש הקשר
  phone: string;
  email: string;
}
