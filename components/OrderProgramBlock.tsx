"use client";

import { Minus, Plus, X } from "lucide-react";
import type { Program, OrderProgram } from "@/lib/types";
import { AVG_WEEKS_PER_YEAR } from "@/lib/constants";
import { displayName } from "@/lib/format";
import { subjectIcon } from "@/lib/subjectIcon";
import styles from "./OrderProgramBlock.module.css";

// מצב פנימי של בלוק מסלול בודד
export interface BlockState {
  mode: "yearly" | "workshop";
  // שנתי: כיתה נבחרת = קיימת במפה, ערך = שיעורים שבועיים (מינ' 1)
  weeklyByGrade: Record<string, number>;
  // סדנה:
  workshopGrades: string[];
  numWorkshops: number;
}

const ils = (n: number) => `${n.toLocaleString("he-IL")} ₪`;

// מצב התחלתי לפי הפורמטים הזמינים (ברירת מחדל: שנתי אם קיים)
export function initBlock(program: Program): BlockState {
  const mode: BlockState["mode"] = program.format.includes("yearly")
    ? "yearly"
    : "workshop";
  return { mode, weeklyByGrade: {}, workshopGrades: [], numWorkshops: 1 };
}

// תרגום מצב הבלוק ל-OrderProgram עם חישוב subtotal
export function computeOrderProgram(
  program: Program,
  state: BlockState
): OrderProgram {
  if (state.mode === "yearly") {
    const gradeWeekly = program.grades
      .filter((g) => g in state.weeklyByGrade)
      .map((grade) => ({ grade, weeklyLessons: state.weeklyByGrade[grade] }));
    const totalWeekly = gradeWeekly.reduce((s, g) => s + g.weeklyLessons, 0);
    const price = program.yearlyPricePerLesson ?? 0;
    return {
      id: program.id,
      subject: program.subject,
      name: program.name,
      mode: "yearly",
      gradeWeekly,
      totalWeekly,
      subtotal: totalWeekly * AVG_WEEKS_PER_YEAR * price,
    };
  }

  const hours = program.workshopHours ?? 0;
  const perHour = program.workshopPricePerHour ?? 0;
  return {
    id: program.id,
    subject: program.subject,
    name: program.name,
    mode: "workshop",
    grades: program.grades.filter((g) => state.workshopGrades.includes(g)),
    numWorkshops: state.numWorkshops,
    subtotal: state.numWorkshops * hours * perHour,
  };
}

// ולידציה: לפחות כיתה אחת (ובסדנה — גם לפחות סדנה אחת)
export function isBlockValid(state: BlockState): boolean {
  if (state.mode === "yearly") {
    return Object.keys(state.weeklyByGrade).length >= 1;
  }
  return state.workshopGrades.length >= 1 && state.numWorkshops >= 1;
}

function NumberStepper({
  value,
  min,
  onChange,
}: {
  value: number;
  min: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className={styles.stepper}>
      <button
        type="button"
        className={styles.stepBtn}
        aria-label="הפחתה"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <Minus className={styles.stepIcon} aria-hidden="true" />
      </button>
      <span className={styles.stepValue}>{value}</span>
      <button
        type="button"
        className={styles.stepBtn}
        aria-label="הוספה"
        onClick={() => onChange(value + 1)}
      >
        <Plus className={styles.stepIcon} aria-hidden="true" />
      </button>
    </div>
  );
}

export default function OrderProgramBlock({
  program,
  value,
  onChange,
  onRemove,
}: {
  program: Program;
  value: BlockState;
  onChange: (next: BlockState) => void;
  onRemove: () => void;
}) {
  const Icon = subjectIcon(program.subject);
  const bothFormats =
    program.format.includes("yearly") && program.format.includes("workshop");

  const order = computeOrderProgram(program, value);

  const setMode = (mode: BlockState["mode"]) => onChange({ ...value, mode });

  const toggleYearlyGrade = (grade: string) => {
    const next = { ...value.weeklyByGrade };
    if (grade in next) {
      delete next[grade];
    } else {
      next[grade] = Math.max(1, program.defaultWeeklyHours || 1);
    }
    onChange({ ...value, weeklyByGrade: next });
  };

  const setWeekly = (grade: string, weekly: number) => {
    onChange({
      ...value,
      weeklyByGrade: { ...value.weeklyByGrade, [grade]: Math.max(1, weekly) },
    });
  };

  const toggleWorkshopGrade = (grade: string) => {
    const has = value.workshopGrades.includes(grade);
    onChange({
      ...value,
      workshopGrades: has
        ? value.workshopGrades.filter((g) => g !== grade)
        : [...value.workshopGrades, grade],
    });
  };

  const selectedYearlyGrades = program.grades.filter(
    (g) => g in value.weeklyByGrade
  );

  return (
    <article className={styles.block}>
      <header className={styles.head}>
        <span className={styles.iconAccent} aria-hidden="true">
          <Icon className={styles.icon} />
        </span>
        <div className={styles.titleBlock}>
          <h3 className={styles.name}>{displayName(program.name)}</h3>
          <p className={styles.subtitle}>{program.subtitle}</p>
          {program.gefenId !== null && (
            <p className={styles.gefen}>
              {program.gefenId === ""
                ? 'תכנית גפ"ן: ___'
                : `תכנית גפ"ן: ${program.gefenId}`}
            </p>
          )}
        </div>

        <button
          type="button"
          className={styles.removeBtn}
          aria-label="הסרת המסלול מההזמנה"
          onClick={onRemove}
        >
          <X className={styles.removeIcon} aria-hidden="true" />
        </button>
      </header>

      {bothFormats && (
        <div
          className={styles.segmented}
          role="group"
          aria-label="בחירת פורמט"
        >
          <button
            type="button"
            className={styles.segment}
            data-active={value.mode === "yearly" || undefined}
            onClick={() => setMode("yearly")}
          >
            מסלול שנתי
          </button>
          <button
            type="button"
            className={styles.segment}
            data-active={value.mode === "workshop" || undefined}
            onClick={() => setMode("workshop")}
          >
            סדנה
          </button>
        </div>
      )}

      {value.mode === "yearly" ? (
        <div className={styles.modeBody}>
          <p className={styles.fieldLabel}>בחרו כיתות:</p>
          <div className={styles.chips}>
            {program.grades.map((grade) => (
              <button
                key={grade}
                type="button"
                className={styles.chip}
                data-active={grade in value.weeklyByGrade || undefined}
                aria-pressed={grade in value.weeklyByGrade}
                onClick={() => toggleYearlyGrade(grade)}
              >
                {grade}
              </button>
            ))}
          </div>

          {selectedYearlyGrades.length > 0 && (
            <div className={styles.gradeRows}>
              {selectedYearlyGrades.map((grade) => (
                <div key={grade} className={styles.gradeRow}>
                  <span className={styles.gradeName}>כיתה {grade}</span>
                  <div className={styles.gradeControl}>
                    <span className={styles.controlLabel}>שיעורים שבועיים</span>
                    <NumberStepper
                      value={value.weeklyByGrade[grade]}
                      min={1}
                      onChange={(v) => setWeekly(grade, v)}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className={styles.summary}>
            <div className={styles.summaryRow}>
              <span>סך שעות שבועיות:</span>
              <strong>{order.totalWeekly ?? 0}</strong>
            </div>
            <div className={styles.summaryRow}>
              <span>מחיר לשיעור:</span>
              <strong>{ils(program.yearlyPricePerLesson ?? 0)}</strong>
            </div>
            <div className={styles.summaryRow} data-total>
              <span>תקציב שנתי:</span>
              <strong>{ils(order.subtotal)}</strong>
            </div>
          </div>
        </div>
      ) : (
        <div className={styles.modeBody}>
          <p className={styles.fieldLabel}>בחרו כיתות:</p>
          <div className={styles.chips}>
            {program.grades.map((grade) => (
              <button
                key={grade}
                type="button"
                className={styles.chip}
                data-active={value.workshopGrades.includes(grade) || undefined}
                aria-pressed={value.workshopGrades.includes(grade)}
                onClick={() => toggleWorkshopGrade(grade)}
              >
                {grade}
              </button>
            ))}
          </div>

          <div className={styles.gradeRow}>
            <span className={styles.gradeName}>מספר סדנאות</span>
            <NumberStepper
              value={value.numWorkshops}
              min={1}
              onChange={(v) => onChange({ ...value, numWorkshops: v })}
            />
          </div>

          <p className={styles.spec}>
            {program.workshopHours} שעות לסדנה ·{" "}
            {ils(program.workshopPricePerHour ?? 0)} לשעה
          </p>

          <div className={styles.summary}>
            <div className={styles.summaryRow} data-total>
              <span>עלות:</span>
              <strong>{ils(order.subtotal)}</strong>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
