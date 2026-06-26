"use client";

import { useState } from "react";
import Header from "./Header";
import ProgramList from "./ProgramList";
import OrderDetails from "./OrderDetails";
import BenefitSelect from "./BenefitSelect";
import ContactForm from "./ContactForm";
import ReviewSend from "./ReviewSend";
import { evaluateBenefit } from "@/lib/benefitRules";
import type {
  Benefit,
  ContactInfo,
  OrderProgram,
  Program,
} from "@/lib/types";
import styles from "./Flow.module.css";

const EMPTY_CONTACT: ContactInfo = {
  schoolName: "",
  city: "",
  managerName: "",
  contactName: "",
  role: "",
  phone: "",
  email: "",
};

export default function Flow({
  programs,
  benefits,
}: {
  programs: Program[];
  benefits: Benefit[];
}) {
  const [step, setStep] = useState<number>(1);
  // ההזמנה שנבנתה במסך 2 — נשמרת לשימוש מסכים 3-5
  const [order, setOrder] = useState<OrderProgram[]>([]);
  // ההטבה שנבחרה במסך 3 — נשמרת למסכים 4-5
  const [selectedBenefitId, setSelectedBenefitId] = useState<string | null>(
    null
  );
  // פרטי הקשר ממסך 4 — נשמרים למסך 5
  const [contact, setContact] = useState<ContactInfo>(EMPTY_CONTACT);
  // המסלולים שנבחרו — נשמר ב-Flow כדי שיהיה זמין למסך 2
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // הסרת מסלול ממסך 2 — מסנכרן את selectedIds; אם לא נשאר מסלול חוזר למסך 1
  const removeProgram = (id: string) => {
    const next = new Set(selectedIds);
    next.delete(id);
    setSelectedIds(next);
    if (next.size === 0) setStep(1);
  };

  const updateContact = (field: keyof ContactInfo, val: string) =>
    setContact((prev) => ({ ...prev, [field]: val }));

  // ההטבה שנבחרה והתועלת המחושבת — למסך 5
  const selectedBenefit =
    benefits.find((b) => b.id === selectedBenefitId) ?? null;
  const selectedBenefitText = selectedBenefit
    ? evaluateBenefit(selectedBenefit, order).benefitText
    : "";

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <ProgramList
            programs={programs}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
            onContinue={() => setStep(2)}
          />
        );
      case 2:
        return (
          <OrderDetails
            programs={programs}
            selectedIds={selectedIds}
            onRemove={removeProgram}
            onBack={() => setStep(1)}
            onContinue={(op) => {
              setOrder(op);
              setStep(3);
            }}
          />
        );
      case 3:
        return (
          <BenefitSelect
            order={order}
            benefits={benefits}
            selectedBenefitId={selectedBenefitId}
            onSelect={setSelectedBenefitId}
            onBack={() => setStep(2)}
            onContinue={() => setStep(4)}
          />
        );
      case 4:
        return (
          <ContactForm
            value={contact}
            onChange={updateContact}
            onBack={() => setStep(3)}
            onContinue={() => setStep(5)}
          />
        );
      case 5:
        return (
          <ReviewSend
            order={order}
            programs={programs}
            contact={contact}
            selectedBenefit={selectedBenefit}
            benefitText={selectedBenefitText}
            onBack={() => setStep(4)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      <Header currentStep={step} />
      <div className={styles.content}>{renderStep()}</div>
    </>
  );
}
