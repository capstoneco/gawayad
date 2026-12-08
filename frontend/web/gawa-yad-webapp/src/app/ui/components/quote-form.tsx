import { useEffect, useRef, useState, type FormEvent } from 'react';
import styles from '../screens/contractor.module.scss';
import { Field, TextArea } from './workspace-ui';

type QuoteInput = {
  opportunityId: string;
  price: number;
  inclusions: string;
  exclusions: string;
  startDate: string;
  endDate: string;
};

export function QuoteForm({
  opportunityId,
  busy,
  onSubmit,
  onDecline,
}: {
  opportunityId: string;
  busy: boolean;
  onSubmit: (input: QuoteInput) => void;
  onDecline: (opportunityId: string) => void;
}) {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    form.current
      ?.querySelector<HTMLInputElement>('input[type="number"]')
      ?.focus();
  }, []);
  const [price, setPrice] = useState('');
  const [inclusions, setInclusions] = useState('');
  const [exclusions, setExclusions] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [confirmation, setConfirmation] = useState<'submit' | 'decline' | ''>(
    '',
  );

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (confirmation !== 'submit') {
      setConfirmation('submit');
      return;
    }
    onSubmit({
      opportunityId,
      price: Number(price),
      inclusions,
      exclusions,
      startDate,
      endDate,
    });
  }

  function confirmSubmit() {
    onSubmit({
      opportunityId,
      price: Number(price),
      inclusions,
      exclusions,
      startDate,
      endDate,
    });
  }

  return (
    <form ref={form} className={styles.form} onSubmit={submit}>
      <h3>Prepare quotation</h3>
      <Field
        label="Quoted price (₱)"
        type="number"
        min="0.01"
        step="0.01"
        value={price}
        onChange={setPrice}
        required
      />
      <TextArea
        label="Inclusions"
        value={inclusions}
        onChange={setInclusions}
        required
      />
      <TextArea
        label="Exclusions"
        value={exclusions}
        onChange={setExclusions}
        required
      />
      <div className={styles.formGrid}>
        <Field
          label="Proposed start date"
          type="date"
          value={startDate}
          onChange={setStartDate}
          required
        />
        <Field
          label="Proposed end date"
          type="date"
          value={endDate}
          onChange={setEndDate}
          required
        />
      </div>
      <div className={styles.actions}>
        <button className={styles.primaryButton} type="submit" disabled={busy}>
          Review and submit quotation
        </button>
        <button
          className={styles.secondaryButton}
          type="button"
          disabled={busy}
          onClick={() => setConfirmation('decline')}
        >
          Decline opportunity
        </button>
      </div>
      {confirmation === 'submit' && (
        <div
          className={styles.confirmation}
          role="group"
          aria-label="Confirm quotation submission"
        >
          <p>
            Submit this quotation? Submitted quotations cannot be revised in
            this demo.
          </p>
          <button
            className={styles.primaryButton}
            type="button"
            disabled={busy}
            onClick={confirmSubmit}
          >
            Confirm submit
          </button>
          <button
            type="button"
            className={styles.textButton}
            onClick={() => setConfirmation('')}
          >
            Cancel
          </button>
        </div>
      )}
      {confirmation === 'decline' && (
        <div
          className={styles.confirmation}
          role="group"
          aria-label="Confirm opportunity decline"
        >
          <p>
            Decline this opportunity? This response will be recorded in the
            demo.
          </p>
          <button
            className={styles.primaryButton}
            type="button"
            disabled={busy}
            onClick={() => onDecline(opportunityId)}
          >
            Confirm decline
          </button>
          <button
            type="button"
            className={styles.textButton}
            onClick={() => setConfirmation('')}
          >
            Cancel
          </button>
        </div>
      )}
    </form>
  );
}
