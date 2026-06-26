"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Program, OrderProgram } from "@/lib/types";
import OrderProgramBlock, {
  type BlockState,
  initBlock,
  computeOrderProgram,
  isBlockValid,
} from "./OrderProgramBlock";
import styles from "./OrderDetails.module.css";

export default function OrderDetails({
  programs,
  selectedIds,
  onRemove,
  onBack,
  onContinue,
}: {
  programs: Program[];
  selectedIds: Set<string>;
  onRemove: (id: string) => void;
  onBack: () => void;
  onContinue: (orderPrograms: OrderProgram[]) => void;
}) {
  // המסלולים שנבחרו, בסדר הקטלוג (programs כבר ממוין)
  const selected = useMemo(
    () => programs.filter((p) => selectedIds.has(p.id)),
    [programs, selectedIds]
  );

  const [blocks, setBlocks] = useState<Record<string, BlockState>>(() =>
    Object.fromEntries(selected.map((p) => [p.id, initBlock(p)]))
  );

  const setBlock = (id: string, next: BlockState) =>
    setBlocks((prev) => ({ ...prev, [id]: next }));

  // הסרת מסלול: מנקה את ה-state המקומי של הבלוק ומסנכרן את selectedIds ב-Flow
  const handleRemove = (id: string) => {
    setBlocks((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    onRemove(id);
  };

  const orderPrograms = selected.map((p) =>
    computeOrderProgram(p, blocks[p.id])
  );
  const totalValue = orderPrograms.reduce((s, op) => s + op.subtotal, 0);
  const allValid = selected.every((p) => isBlockValid(blocks[p.id]));

  return (
    <section className={styles.screen}>
      <div className={styles.scrollArea}>
        <header className={styles.head}>
          <h2 className={styles.title}>פרטי הזמנה</h2>
          <p className={styles.subtitle}>
            הגדירו כיתות, היקף והיקף תמחור לכל מסלול שנבחר
          </p>
        </header>

        <div className={styles.blocks}>
          {selected.map((program) => (
            <OrderProgramBlock
              key={program.id}
              program={program}
              value={blocks[program.id]}
              onChange={(next) => setBlock(program.id, next)}
              onRemove={() => handleRemove(program.id)}
            />
          ))}
        </div>
      </div>

      {/* אזור תחתון קבוע */}
      <div className={styles.bottomBar}>
        <div className={styles.bottomInner}>
          <div className={styles.totalRow}>
            <span className={styles.totalLabel}>סכום כולל:</span>
            <span className={styles.totalValue}>
              {totalValue.toLocaleString("he-IL")} ₪
            </span>
          </div>

          <div className={styles.actions}>
            {/* RTL: "הבא" ראשון ב-DOM → יושב בימין; "הקודם" אחרון → בשמאל */}
            <button
              type="button"
              className={styles.nextBtn}
              disabled={!allValid}
              onClick={() => onContinue(orderPrograms)}
            >
              הבא
              <ArrowLeft className={styles.btnIcon} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.backBtn}
              onClick={onBack}
            >
              <ArrowRight className={styles.btnIcon} aria-hidden="true" />
              הקודם
            </button>
          </div>

          {!allValid && (
            <p className={styles.navHint}>
              יש לבחור כיתות לכל מסלול כדי להמשיך
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
