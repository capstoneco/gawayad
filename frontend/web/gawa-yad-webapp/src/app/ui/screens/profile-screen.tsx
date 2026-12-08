import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { SERVICE_AREAS } from '../../domain/constants/contractor-fixtures';
import type {
  ContractorProfile,
  ContractorWorkspaceState,
} from '../../domain/models/contractor';
import { Field, Feedback, StatusBadge } from '../components/workspace-ui';
import { ProfileProjectExamples } from '../components/profile-project-examples';
import styles from './profile-screen.module.scss';

const SECTIONS = [
  { id: 'contact', label: 'Contact' },
  { id: 'business', label: 'Business' },
  { id: 'areas', label: 'Service areas' },
  { id: 'projects', label: 'Projects' },
] as const;
type ProfileSection = (typeof SECTIONS)[number]['id'];

export function ProfileScreen({
  workspace,
  busy,
  feedback,
  onSave,
}: {
  workspace: ContractorWorkspaceState;
  busy: boolean;
  feedback: string;
  onSave: (profile: ContractorProfile) => void;
}) {
  const [draft, setDraft] = useState(workspace.profile);
  const [section, setSection] = useState<ProfileSection>('contact');
  const [validation, setValidation] = useState<{
    name: string;
    message: string;
  } | null>(null);
  const [showFeedback, setShowFeedback] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const invalidControl = useRef<HTMLInputElement | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const dirty = JSON.stringify(draft) !== JSON.stringify(workspace.profile);
  const profile = workspace.profile;
  useEffect(() => heading.current?.focus(), []);
  useEffect(() => setDraft(workspace.profile), [workspace.profile]);
  useEffect(() => {
    if (validation) invalidControl.current?.focus();
  }, [validation]);

  function update<K extends keyof ContractorProfile>(
    key: K,
    value: ContractorProfile[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
    setValidation(null);
    setShowFeedback(false);
  }
  function identity(key: 'name' | 'email' | 'phone' | 'city', value: string) {
    update('identity', { ...draft.identity, [key]: value });
  }
  function field(name: string) {
    return {
      name,
      error: validation?.name === name ? validation.message : undefined,
    };
  }
  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next =
      event.key === 'ArrowRight'
        ? (index + 1) % SECTIONS.length
        : event.key === 'ArrowLeft'
          ? (index + SECTIONS.length - 1) % SECTIONS.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? SECTIONS.length - 1
              : -1;
    if (next < 0) return;
    event.preventDefault();
    setSection(SECTIONS[next].id);
    tabs.current[next]?.focus();
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const invalid =
      event.currentTarget.querySelector<HTMLInputElement>('input:invalid');
    if (invalid) {
      const target = SECTIONS.find(
        ({ id }) =>
          id ===
          invalid
            .closest('[data-profile-section]')
            ?.getAttribute('data-profile-section'),
      );
      if (target) setSection(target.id);
      invalidControl.current = invalid;
      setValidation({
        name: invalid.name,
        message:
          invalid.name === 'serviceAreas'
            ? 'Choose at least one service area.'
            : invalid.name.startsWith('example-')
              ? 'Each project example needs a description, location and approximate value above zero.'
              : invalid.validity.valueMissing
                ? 'Complete this field.'
                : invalid.validity.patternMismatch
                  ? 'Enter a value, not just spaces.'
                  : invalid.validationMessage,
      });
      return;
    }
    setValidation(null);
    setShowFeedback(true);
    onSave(draft);
  }
  return (
    <div className={styles.profile}>
      <header className={styles.heading}>
        <h1 ref={heading} tabIndex={-1}>
          Profile
        </h1>
        <p>Business & experience</p>
      </header>
      <section className={styles.summary} aria-label="Business summary">
        <span className={styles.businessIcon} aria-hidden="true">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <path d="M4 21V6h9v15M13 11h7v10M2 21h20M7 9h3M7 13h3M7 17h3M16 14h1M16 18h1" />
          </svg>
        </span>
        <div className={styles.businessTitle}>
          <h2>{profile.businessName || 'Your business'}</h2>
          <p>
            {[profile.identity.name, profile.identity.city]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <StatusBadge>
            {busy
              ? 'Saving'
              : dirty
                ? 'Unsaved changes'
                : profile.profileStatus}
          </StatusBadge>
        </div>
        <dl className={styles.stats}>
          <div>
            <dt>Service areas</dt>
            <dd>{profile.serviceAreas.length}</dd>
          </div>
          <div>
            <dt>Years</dt>
            <dd>{profile.yearsExperience}</dd>
          </div>
          <div>
            <dt>Examples</dt>
            <dd>{profile.projectExamples.length}</dd>
          </div>
        </dl>
      </section>
      <form
        className={styles.form}
        noValidate
        onSubmit={submit}
        aria-busy={busy}
      >
        <div
          className={styles.tabs}
          role="tablist"
          aria-label="Profile sections"
        >
          {SECTIONS.map((entry, index) => (
            <button
              key={entry.id}
              type="button"
              role="tab"
              ref={(node) => {
                tabs.current[index] = node;
              }}
              id={id + '-tab-' + entry.id}
              aria-controls={id + '-panel-' + entry.id}
              aria-selected={section === entry.id}
              tabIndex={section === entry.id ? 0 : -1}
              disabled={busy}
              onClick={() => setSection(entry.id)}
              onKeyDown={(event) => navigate(event, index)}
            >
              {entry.label}
            </button>
          ))}
        </div>
        <section
          className={styles.panel}
          role="tabpanel"
          id={id + '-panel-contact'}
          aria-labelledby={id + '-tab-contact'}
          data-profile-section="contact"
          hidden={section !== 'contact'}
        >
          <fieldset disabled={busy}>
            <legend>Contact details</legend>
            <div className={styles.fields}>
              <Field
                {...field('name')}
                label="Full name"
                value={draft.identity.name}
                onChange={(value) => identity('name', value)}
                pattern={'.*\\S.*'}
                required
              />
              <Field
                {...field('email')}
                label="Email address"
                type="email"
                value={draft.identity.email ?? ''}
                onChange={(value) => identity('email', value)}
                required
              />
              <Field
                {...field('phone')}
                label="Phone number"
                type="tel"
                value={draft.identity.phone ?? ''}
                onChange={(value) => identity('phone', value)}
                pattern={'.*\\S.*'}
                required
              />
              <Field
                {...field('city')}
                label="City"
                value={draft.identity.city ?? ''}
                onChange={(value) => identity('city', value)}
                pattern={'.*\\S.*'}
                required
              />
            </div>
          </fieldset>
        </section>
        <section
          className={styles.panel}
          role="tabpanel"
          id={id + '-panel-business'}
          aria-labelledby={id + '-tab-business'}
          data-profile-section="business"
          hidden={section !== 'business'}
        >
          <fieldset disabled={busy}>
            <legend>Business & experience</legend>
            <div className={styles.fields}>
              <Field
                {...field('businessName')}
                label="Business name"
                value={draft.businessName}
                onChange={(value) => update('businessName', value)}
                pattern={'.*\\S.*'}
                required
              />
              <Field
                {...field('yearsExperience')}
                label="Years in operation"
                type="number"
                min={0}
                max={80}
                step={1}
                value={draft.yearsExperience}
                onChange={(value) => update('yearsExperience', Number(value))}
                required
              />
            </div>
          </fieldset>
        </section>
        <section
          className={styles.panel}
          role="tabpanel"
          id={id + '-panel-areas'}
          aria-labelledby={id + '-tab-areas'}
          data-profile-section="areas"
          hidden={section !== 'areas'}
        >
          <fieldset disabled={busy} aria-describedby={id + '-area-hint'}>
            <legend>Service areas</legend>
            <p className={styles.hint} id={id + '-area-hint'}>
              Select at least one area where you work.
            </p>
            <div className={styles.areas}>
              {SERVICE_AREAS.map((area, index) => (
                <label key={area}>
                  <input
                    type="checkbox"
                    name="serviceAreas"
                    checked={draft.serviceAreas.includes(area)}
                    required={index === 0 && !draft.serviceAreas.length}
                    aria-invalid={
                      index === 0 && validation?.name === 'serviceAreas'
                        ? true
                        : undefined
                    }
                    aria-describedby={
                      index === 0 && validation?.name === 'serviceAreas'
                        ? id + '-area-error'
                        : undefined
                    }
                    onChange={() =>
                      update(
                        'serviceAreas',
                        draft.serviceAreas.includes(area)
                          ? draft.serviceAreas.filter((entry) => entry !== area)
                          : [...draft.serviceAreas, area],
                      )
                    }
                  />
                  {area}
                </label>
              ))}
            </div>
            {validation?.name === 'serviceAreas' && (
              <p className={styles.error} id={id + '-area-error'} role="alert">
                {validation.message}
              </p>
            )}
          </fieldset>
        </section>
        <section
          className={styles.panel}
          role="tabpanel"
          id={id + '-panel-projects'}
          aria-labelledby={id + '-tab-projects'}
          data-profile-section="projects"
          hidden={section !== 'projects'}
        >
          <fieldset disabled={busy}>
            <legend>Project examples</legend>
            <ProfileProjectExamples
              examples={draft.projectExamples}
              onChange={(examples) => update('projectExamples', examples)}
              validation={validation}
            />
          </fieldset>
        </section>
        {showFeedback && feedback && (
          <Feedback error={feedback.startsWith('Error:')}>
            {feedback.replace(/^Error: /, '')}
          </Feedback>
        )}
        <footer className={styles.actions}>
          <span>Changes stay in this demo.</span>
          <button
            type="button"
            className={styles.secondary}
            disabled={busy}
            onClick={() => {
              setDraft(workspace.profile);
              setValidation(null);
              setShowFeedback(false);
            }}
          >
            Cancel
          </button>
          <button type="submit" className={styles.primary} disabled={busy}>
            {busy ? 'Saving…' : 'Save profile'}
          </button>
        </footer>
      </form>
    </div>
  );
}
