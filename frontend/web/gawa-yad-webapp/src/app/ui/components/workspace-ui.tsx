import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from 'react';
import styles from '../screens/contractor.module.scss';
import {
  asFileMetadata,
  validateSelectedFiles,
} from '../../data-access/mock-service';
import type {
  ContractorProject,
  FileMetadata,
  ProjectMilestone,
} from '../../domain/models/contractor';

export const TODAY = new Date().toISOString().slice(0, 10);

export function money(value: number): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
  }).format(value);
}

export function StatusBadge({ children }: { children: string }) {
  return (
    <span className={styles.statusBadge} data-status={children}>
      {children}
    </span>
  );
}

export function Field({
  label,
  value,
  onChange,
  type = 'text',
  required = false,
  min,
  max,
  step,
  hint,
  name,
  pattern,
  error,
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  min?: number | string;
  max?: number | string;
  step?: number | string;
  hint?: string;
  name?: string;
  pattern?: string;
  error?: string;
}) {
  const errorId = useId();
  return (
    <label className={styles.field}>
      <span id={name ? errorId + '-label' : undefined}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </span>
      <input
        type={type}
        name={name}
        aria-labelledby={name ? errorId + '-label' : undefined}
        pattern={pattern}
        aria-invalid={error ? true : undefined}
        value={value}
        required={required}
        min={min}
        max={max}
        step={step}
        aria-describedby={
          [
            hint ? `${label.replace(/\s/g, '-')}-hint` : '',
            error ? errorId : '',
          ]
            .filter(Boolean)
            .join(' ') || undefined
        }
        onChange={(event) => onChange(event.currentTarget.value)}
      />
      {hint && <small id={`${label.replace(/\s/g, '-')}-hint`}>{hint}</small>}
      {error && (
        <small id={errorId} className={styles.fieldError} role="alert">
          {error}
        </small>
      )}
    </label>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  required = false,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  rows?: number;
}) {
  return (
    <label className={styles.field}>
      <span>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </span>
      <textarea
        value={value}
        rows={rows}
        required={required}
        onChange={(event) => onChange(event.currentTarget.value)}
      />
    </label>
  );
}

export function Feedback({
  children,
  error = false,
}: {
  children: ReactNode;
  error?: boolean;
}) {
  return (
    <p
      className={error ? styles.error : styles.success}
      role="status"
      aria-live="polite"
    >
      {children}
    </p>
  );
}

export function ScreenCard({ children }: { children: React.ReactNode }) {
  return <section className={styles.card}>{children}</section>;
}

export function SectionTitle({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), [title]);
  return (
    <header className={styles.sectionTitle}>
      <p className={styles.eyebrow}>CONTRACTOR WORKSPACE</p>
      <h1 ref={heading} tabIndex={-1}>
        {title}
      </h1>
      <p>{description}</p>
    </header>
  );
}

export function FileMetadataList({
  files,
  onRemove,
}: {
  files: FileMetadata[];
  onRemove?: (index: number) => void;
}) {
  if (!files.length) return <p className={styles.muted}>No files selected.</p>;
  return (
    <ul className={styles.fileList}>
      {files.map((file, index) => (
        <li key={`${file.name}-${index}`}>
          <span>
            {file.name}{' '}
            <small>
              ({(file.size / 1024 / 1024).toFixed(2)} MB · demo metadata only)
            </small>
          </span>
          {onRemove && (
            <button
              type="button"
              className={styles.textButton}
              onClick={() => onRemove(index)}
            >
              Remove
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

export function FileSelector({
  label,
  multiple = false,
  error,
  onFiles,
}: {
  label: string;
  multiple?: boolean;
  error?: string;
  onFiles: (files: FileMetadata[]) => void;
}) {
  const [message, setMessage] = useState('');
  const errorId = useId();
  const validationMessage = message || error;
  function choose(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []).map(
      asFileMetadata,
    );
    const error = validateSelectedFiles(files);
    setMessage(error);
    if (!error && files.length) onFiles(files);
    event.currentTarget.value = '';
  }
  return (
    <label className={styles.field}>
      <span>{label}</span>
      <input
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
        multiple={multiple}
        onChange={choose}
        aria-invalid={validationMessage ? true : undefined}
        aria-describedby={validationMessage ? errorId : undefined}
      />
      {validationMessage && (
        <small
          className={`${styles.error} ${styles.fieldError}`}
          id={errorId}
          role="alert"
        >
          {validationMessage}
        </small>
      )}
      <small>
        PDF, JPEG or PNG · max 10 MB per file
        {multiple ? ' and 5 files per evidence submission' : ''}. Only
        filename/type/size are kept in this demo.
      </small>
    </label>
  );
}

export function ProjectPicker({
  projects,
  selectedId,
  onSelect,
}: {
  projects: ContractorProject[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <label className={styles.field}>
      <span>Assigned project</span>
      <select
        value={selectedId}
        onChange={(event) => onSelect(event.currentTarget.value)}
      >
        {projects.map((project) => (
          <option value={project.id} key={project.id}>
            {project.title} — {project.status}
          </option>
        ))}
      </select>
    </label>
  );
}

export function History({ submissions }: { submissions: ProjectMilestone }) {
  if (!submissions.submissions.length)
    return <p className={styles.muted}>No progress evidence submitted.</p>;
  return (
    <ol className={styles.historyList}>
      {submissions.submissions.map((entry, index) => (
        <li key={`${entry.date}-${index}`}>
          <strong>{entry.status}</strong>
          <time>{entry.date}</time>
          <p>{entry.note}</p>
          <FileMetadataList files={entry.evidence} />
        </li>
      ))}
    </ol>
  );
}
