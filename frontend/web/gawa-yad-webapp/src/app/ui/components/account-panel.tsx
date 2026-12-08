import { useEffect, useRef, type FormEvent } from 'react';
import styles from '../../app.module.scss';
import {
  DEMO_NOTICE,
  EYEBROWS,
  PAGE_TITLES,
  SIGNUP_DEMO_NOTICE,
  SUBMIT_LABELS,
} from '../../domain/constants/account';
import type { AccountMode } from '../../domain/models/account';
import { AccountFormFields } from './account-fields';
import { Icon } from './icon';

function AccountHeading({
  mode,
  focusVersion,
}: {
  mode: AccountMode;
  focusVersion: number;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const previousMode = useRef(mode);
  useEffect(() => {
    if (previousMode.current !== mode || focusVersion > 0) {
      heading.current?.focus();
    }
    previousMode.current = mode;
  }, [focusVersion, mode]);
  return (
    <>
      <p className={styles.eyebrow}>{EYEBROWS[mode]}</p>
      <h2
        id="account-title"
        className={styles.accountHeading}
        ref={heading}
        tabIndex={-1}
      >
        {PAGE_TITLES[mode]}
      </h2>
      <p className={styles.accountCopy}>
        {mode === 'signup'
          ? 'Create a contractor profile to continue to your workspace.'
          : 'Sign in to your contractor workspace or open the demo.'}
      </p>
    </>
  );
}

function AccountSwitch({
  mode,
  onModeChange,
}: {
  mode: 'login' | 'signup';
  onModeChange: (mode: 'login' | 'signup') => void;
}) {
  return (
    <div className={styles.accountSwitch}>
      <span>
        {mode === 'login' ? 'New to GawaYad?' : 'Already have an account?'}
      </span>
      <button
        className={styles.backButton}
        type="button"
        onClick={() => onModeChange(mode === 'login' ? 'signup' : 'login')}
      >
        {mode === 'login' ? 'Sign up' : 'Sign in'}
      </button>
    </div>
  );
}

export function AccountPanel({
  mode,
  status,
  busy,
  focusVersion,
  onModeChange,
  onSubmit,
  onTryContractorDemo,
}: {
  mode: AccountMode;
  status: string;
  busy: boolean;
  focusVersion: number;
  onModeChange: (mode: 'login' | 'signup') => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onTryContractorDemo: () => void;
}) {
  function changeMode(nextMode: 'login' | 'signup') {
    onModeChange(nextMode);
  }

  return (
    <section className={styles.accountSection} aria-labelledby="account-title">
      <div className={styles.accountCard}>
        <AccountHeading mode={mode} focusVersion={focusVersion} />
        <form
          key={mode}
          className={styles.accountForm}
          aria-label="Account details"
          aria-describedby="demo-notice"
          noValidate
          onSubmit={onSubmit}
        >
          <AccountFormFields mode={mode} />
          <button className={styles.submitButton} type="submit" disabled={busy}>
            {SUBMIT_LABELS[mode]} <Icon name="arrow" />
          </button>
        </form>
        {mode === 'login' && (
          <button
            className={styles.demoButton}
            type="button"
            disabled={busy}
            onClick={onTryContractorDemo}
          >
            Try contractor demo
          </button>
        )}
        <AccountSwitch mode={mode} onModeChange={changeMode} />
        <p className={styles.status} role="status" aria-live="polite">
          {status}
        </p>
        <p className={styles.demoNotice} id="demo-notice">
          {mode === 'signup' ? SIGNUP_DEMO_NOTICE : DEMO_NOTICE}
        </p>
      </div>
    </section>
  );
}
