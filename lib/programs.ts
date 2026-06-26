import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { marked } from "marked";
import type { Program, ProgramFormat } from "./types";

// re-export — נשמר ב-API של programs.ts, אך מוגדר בקובץ בטוח-ללקוח (ללא fs)
export { AVG_WEEKS_PER_YEAR } from "./constants";

// סדר התצוגה המפורש של הקטלוג
export const CATALOG_ORDER = [
  "physics-plus",
  "kef-plus",
  "sipur-plus",
  "dibur-plus",
  "mastering-dialogue",
] as const;

const PROGRAMS_DIR = path.join(process.cwd(), "content", "programs");

// המרה בטוחה למספר (gray-matter עשוי להחזיר מחרוזות)
function num(value: unknown, fallback = 0): number {
  if (value === null || value === undefined || value === "") return fallback;
  const n = Number(value);
  return Number.isNaN(n) ? fallback : n;
}

// מספר או null — שומר על null מפורש כשאין תמחור לפורמט
function numOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
}

function parseProgram(fileContents: string): Program {
  const { data, content } = matter(fileContents);
  const descriptionHtml = marked.parse(content.trim(), { async: false }) as string;

  return {
    id: data.id as string,
    subject: data.subject as string,
    name: data.name as string,
    subtitle: data.subtitle as string,
    gradesLabel: data.gradesLabel as string,
    grades: (data.grades as string[]) ?? [],
    format: (data.format as ProgramFormat[]) ?? [],
    lessonMinutes: num(data.lessonMinutes),
    // gefenId: null = אין, "" = יש אך מספר חסר (TODO), אחרת מחרוזת
    gefenId:
      data.gefenId === null || data.gefenId === undefined
        ? null
        : String(data.gefenId),
    points: num(data.points),
    descriptionHtml,
    acquire: (data.acquire as string[]) ?? [],

    yearlyPricePerLesson: numOrNull(data.yearlyPricePerLesson),
    defaultWeeklyHours: num(data.defaultWeeklyHours),

    workshopHours: numOrNull(data.workshopHours),
    workshopPricePerHour: numOrNull(data.workshopPricePerHour),
  };
}

// קורא את כל קבצי ה-md, ממיר את הגוף ל-HTML, וממיין לפי CATALOG_ORDER.
export function getPrograms(): Program[] {
  const files = fs
    .readdirSync(PROGRAMS_DIR)
    .filter((f) => f.endsWith(".md"));

  const programs = files.map((file) =>
    parseProgram(fs.readFileSync(path.join(PROGRAMS_DIR, file), "utf8"))
  );

  const order = CATALOG_ORDER as readonly string[];
  return programs.sort((a, b) => {
    const ia = order.indexOf(a.id);
    const ib = order.indexOf(b.id);
    // id-ים שלא ברשימה יורדים לסוף
    return (ia === -1 ? order.length : ia) - (ib === -1 ? order.length : ib);
  });
}

export function getProgram(id: string): Program | undefined {
  return getPrograms().find((p) => p.id === id);
}
