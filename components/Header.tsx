import Image from "next/image";
import Stepper from "./Stepper";
import styles from "./Header.module.css";

export default function Header({ currentStep }: { currentStep: number }) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.brandRow}>
          <Image
            className={styles.logo}
            src="/logo.png"
            alt="חינוך+"
            width={240}
            height={96}
            priority
          />
          <h1 className={styles.title}>
            הזמנת תוכניות לבתי ספר יסודי תשפ״ז
          </h1>
        </div>

        <div className={styles.stepperRow}>
          <Stepper currentStep={currentStep} />
        </div>
      </div>
    </header>
  );
}
