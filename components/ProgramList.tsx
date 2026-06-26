"use client";

import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import type { Program } from "@/lib/types";
import ProgramCard from "./ProgramCard";
import styles from "./ProgramList.module.css";

export default function ProgramList({
  programs,
  selectedIds,
  onToggleSelect,
  onContinue,
}: {
  programs: Program[];
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onContinue: () => void;
}) {
  // כרטיס פתוח אחד בכל פעם (null = הכל סגור)
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) =>
    setExpandedId((cur) => (cur === id ? null : id));

  const count = selectedIds.size;

  return (
    <section className={styles.screen}>
      {/* האזור היחיד שנגלל — כותרת המסך + רשימת הכרטיסים */}
      <div className={styles.scrollArea}>
        <header className={styles.head}>
          <h2 className={styles.title}>בחירת מסלול</h2>
          <p className={styles.subtitle}>בחרו תוכנית אחת או יותר להצעת מחיר</p>
        </header>

        <div className={styles.list}>
          {programs.map((program) => (
            <ProgramCard
              key={program.id}
              program={program}
              selected={selectedIds.has(program.id)}
              expanded={expandedId === program.id}
              onToggleSelect={() => onToggleSelect(program.id)}
              onToggleExpand={() => toggleExpand(program.id)}
            />
          ))}
        </div>
      </div>

      {/* בר תחתון קבוע (חלק מה-flex column, לא צף) */}
      <div className={styles.stickyBar}>
        <div className={styles.stickyInner}>
          {/* RTL: הכפתור הראשי ראשון ב-DOM → יושב בימין; הספירה אחריו → בשמאל */}
          <button
            type="button"
            className={styles.continueBtn}
            disabled={count === 0}
            onClick={onContinue}
          >
            להצעת מחיר
            <ArrowLeft className={styles.continueIcon} aria-hidden="true" />
          </button>
          <span className={styles.count}>
            {count > 0 ? `${count} מסלולים נבחרו` : "לא נבחרו מסלולים"}
          </span>
        </div>
      </div>
    </section>
  );
}
