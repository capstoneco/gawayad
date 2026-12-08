import styles from '../../app.module.scss';
import { Icon } from './icon';

const FEATURES = [
  { icon: 'home', label: 'Complete your profile' },
  { icon: 'people', label: 'Respond to opportunities' },
  { icon: 'shield', label: 'Track assigned work' },
] as const;

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <p className={styles.trustPill}>
        <Icon name="shield" />
        Tools for your contractor business
      </p>
      <h1 id="hero-title">
        Your contractor work,
        <br />
        managed with <span className={styles.accent}>clarity.</span>
      </h1>
      <p className={styles.heroCopy}>
        Keep your profile and screening current, respond to shortlisted work,
        and follow assigned project progress.
      </p>
      <ul className={styles.features} aria-label="Project possibilities">
        {FEATURES.map(({ icon, label }) => (
          <li key={icon}>
            <Icon name={icon} />
            <span>{label}</span>
          </li>
        ))}
      </ul>
      <p className={styles.trustNote}>
        <Icon name="shield" />A contractor workspace for your GawaYad work.
      </p>
    </section>
  );
}
