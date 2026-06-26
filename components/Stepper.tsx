import styles from "./Stepper.module.css";

const STEPS = [
  "בחירת מסלול",
  "פרטי הזמנה",
  "בחירת הטבה",
  "פרטי קשר",
  "שליחה",
];

export default function Stepper({ currentStep }: { currentStep: number }) {
  // אחוז ההתקדמות של הקו הממולא: ממרכז עיגול 1 עד מרכז העיגול הנוכחי
  const total = STEPS.length;
  const progress =
    total > 1 ? ((Math.min(currentStep, total) - 1) / (total - 1)) * 100 : 0;

  return (
    <nav className={styles.stepper} aria-label="שלבי ההזמנה">
      <div className={styles.track} aria-hidden="true">
        <span
          className={styles.trackFill}
          style={{ width: `${progress}%` }}
        />
      </div>

      <ol className={styles.steps}>
        {STEPS.map((label, i) => {
          const stepNum = i + 1;
          const isDone = stepNum < currentStep;
          const isActive = stepNum === currentStep;
          const state = isDone ? "done" : isActive ? "active" : "future";

          return (
            <li key={label} className={styles.step}>
              <span
                className={styles.circle}
                data-state={state}
                aria-current={isActive ? "step" : undefined}
              >
                {isDone ? (
                  <svg
                    className={styles.check}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 12.5l4.5 4.5L19 7"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  stepNum
                )}
              </span>
              <span className={styles.label} data-state={state}>
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
