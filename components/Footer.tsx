import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <span className={styles.company}>הכי פלוס בחינוך בע״מ</span>

        <nav className={styles.contact} aria-label="פרטי יצירת קשר">
          <a className={styles.link} href="tel:0522455209">
            טלפון: 052-2455209
          </a>
          <a className={styles.link} href="mailto:office@edu-plus.co.il">
            מייל: office@edu-plus.co.il
          </a>
          <a
            className={styles.link}
            href="https://www.edu-plus.co.il"
            target="_blank"
            rel="noopener noreferrer"
          >
            אתר: www.edu-plus.co.il
          </a>
        </nav>
      </div>
    </footer>
  );
}
