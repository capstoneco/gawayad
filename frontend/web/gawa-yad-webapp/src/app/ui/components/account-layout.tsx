import type { ReactNode } from 'react';
import styles from '../../app.module.scss';
import { Hero } from './hero';

export function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.appShell}>
      <header className={styles.topBar}>
        <div className={styles.brand}>
          <img
            className={styles.brandLogo}
            src="/gawa-yad-logo.jpeg"
            alt="GawaYad logo"
            width={44}
            height={44}
          />
          <span>GawaYad</span>
        </div>
        <span className={styles.headerNote}>Contractor workspace</span>
      </header>
      <main className={styles.main}>
        <Hero />
        {children}
      </main>
      <footer className={styles.footer}>
        <span>GawaYad</span>
        <span>Support your contractor work with GawaYad.</span>
      </footer>
      <DecorativeWave />
    </div>
  );
}

function DecorativeWave() {
  return (
    <svg
      className={styles.wave}
      viewBox="0 0 1440 180"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern
          id="blueprint-grid"
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <path d="M24 0H0V24" fill="none" stroke="#DCE1E7" strokeWidth="1" />
        </pattern>
      </defs>
      <path d="M0 20Q460 160 940 80T1440 48V180H0Z" fill="#fff" />
      <path
        d="M0 20Q460 160 940 80T1440 48"
        fill="none"
        stroke="#F4B400"
        strokeWidth="5"
      />
      <path d="M950 90H1440V180H950Z" fill="url(#blueprint-grid)" />
      <path
        d="m1000 135 130-32 140 24 80-30 60 12m-260 71V105m120 22v53"
        fill="none"
        stroke="#0B2545"
        strokeOpacity=".25"
      />
    </svg>
  );
}
