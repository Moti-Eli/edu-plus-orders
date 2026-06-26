"use client";

import { Check, ChevronDown } from "lucide-react";
import type { Program } from "@/lib/types";
import { displayName } from "@/lib/format";
import { subjectIcon } from "@/lib/subjectIcon";
import styles from "./ProgramCard.module.css";

const FORMAT_LABEL: Record<string, string> = {
  yearly: "מסלול שנתי",
  workshop: "סדנה",
};

export default function ProgramCard({
  program,
  selected,
  expanded,
  onToggleSelect,
  onToggleExpand,
}: {
  program: Program;
  selected: boolean;
  expanded: boolean;
  onToggleSelect: () => void;
  onToggleExpand: () => void;
}) {
  const Icon = subjectIcon(program.subject);
  const panelId = `program-panel-${program.id}`;

  return (
    <article
      className={styles.card}
      data-selected={selected || undefined}
    >
      <div className={styles.top}>
        {/* צ'ק-בוקס בחירה — כפתור עצמאי */}
        <button
          type="button"
          className={styles.checkbox}
          data-checked={selected || undefined}
          aria-pressed={selected}
          aria-label={selected ? "ביטול בחירת המסלול" : "בחירת המסלול"}
          onClick={onToggleSelect}
        >
          {selected && <Check className={styles.checkIcon} aria-hidden="true" />}
        </button>

        {/* אקסנט עגול עם אייקון הנושא */}
        <span className={styles.iconAccent} aria-hidden="true">
          <Icon className={styles.subjectIcon} />
        </span>

        {/* שם + תת-כותרת */}
        <div className={styles.titleBlock}>
          <h3 className={styles.name}>{displayName(program.name)}</h3>
          <p className={styles.subtitle}>{program.subtitle}</p>
        </div>

        {/* בועות: כיתות + פורמט */}
        <div className={styles.badges}>
          <span className={styles.gradesBadge}>{program.gradesLabel}</span>
          {program.format.map((f) => (
            <span key={f} className={styles.formatBadge}>
              {FORMAT_LABEL[f] ?? f}
            </span>
          ))}
        </div>

        {/* חץ פתיחה — כפתור עצמאי */}
        <button
          type="button"
          className={styles.expandBtn}
          aria-expanded={expanded}
          aria-controls={panelId}
          aria-label={expanded ? "סגירת פירוט המסלול" : "פתיחת פירוט המסלול"}
          onClick={onToggleExpand}
        >
          <ChevronDown
            className={styles.chevron}
            data-expanded={expanded || undefined}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* פאנל מתרחב */}
      <div
        id={panelId}
        className={styles.panel}
        data-expanded={expanded || undefined}
        role="region"
      >
        <div className={styles.panelInner}>
          <div
            className={styles.description}
            dangerouslySetInnerHTML={{ __html: program.descriptionHtml }}
          />
          <h4 className={styles.acquireTitle}>מה הילדים ירכשו:</h4>
          <ul className={styles.acquireList}>
            {program.acquire.map((item, i) => (
              <li key={i} className={styles.acquireItem}>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
