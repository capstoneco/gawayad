import { useState } from 'react';
import styles from '../../app.module.scss';
import type { AccountMode } from '../../domain/models/account';
import { Icon } from './icon';

function getFieldIcon(type: 'text' | 'email' | 'tel', name: string) {
  if (type === 'email') return 'mail';
  if (type === 'tel') return 'phone';
  return name === 'name' ? 'person' : 'pin';
}

function AccountTextField({
  label,
  name,
  autoComplete,
  type,
  placeholder,
}: {
  label: string;
  name: string;
  autoComplete: string;
  type: 'text' | 'email' | 'tel';
  placeholder: string;
}) {
  return (
    <label className={styles.fieldGroup}>
      <span>{label}</span>
      <span className={styles.inputControl}>
        <Icon name={getFieldIcon(type, name)} />
        <input
          autoComplete={autoComplete}
          name={name}
          placeholder={placeholder}
          required
          type={type}
        />
      </span>
    </label>
  );
}

function PasswordField({ creatingPassword }: { creatingPassword: boolean }) {
  const [visible, setVisible] = useState(false);
  const id = 'password';
  return (
    <div className={styles.fieldGroup}>
      <label htmlFor={id}>Password</label>
      <span className={`${styles.inputControl} ${styles.passwordControl}`}>
        <Icon name="lock" />
        <input
          id={id}
          name="password"
          autoComplete={creatingPassword ? 'new-password' : 'current-password'}
          aria-describedby={creatingPassword ? 'password-guidance' : undefined}
          minLength={creatingPassword ? 8 : undefined}
          placeholder="At least 8 characters"
          required
          type={visible ? 'text' : 'password'}
        />
        <button
          className={styles.visibilityButton}
          type="button"
          aria-controls={id}
          aria-label={`${visible ? 'Hide' : 'Show'} password`}
          aria-pressed={visible}
          onClick={() => setVisible((value) => !value)}
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      </span>
    </div>
  );
}

export function AccountFormFields({ mode }: { mode: AccountMode }) {
  const creatingPassword = mode !== 'login';
  return (
    <>
      {mode === 'signup' ? (
        <div className={styles.signupFields}>
          <AccountTextField
            label="Full name"
            name="name"
            autoComplete="name"
            type="text"
            placeholder="Your full name"
          />
          <AccountTextField
            label="Email address"
            name="email"
            autoComplete="email"
            type="email"
            placeholder="name@example.com"
          />
          <AccountTextField
            label="Phone number"
            name="phone"
            autoComplete="tel"
            type="tel"
            placeholder="0917 555 0132"
          />
          <AccountTextField
            label="City"
            name="city"
            autoComplete="address-level2"
            type="text"
            placeholder="Quezon City"
          />
        </div>
      ) : (
        <AccountTextField
          label="Email"
          name="email"
          autoComplete="email"
          type="email"
          placeholder="name@example.com"
        />
      )}
      <PasswordField creatingPassword={creatingPassword} />
      {creatingPassword && (
        <p className={styles.passwordGuidance} id="password-guidance">
          Use at least 8 characters. Longer passwords are welcome.
        </p>
      )}
    </>
  );
}
