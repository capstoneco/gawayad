import { useEffect, useRef, useState } from 'react';
import shared from './contractor.module.scss';
import styles from './screening-screen.module.scss';
import { DOCUMENT_KINDS } from '../../domain/constants/contractor-fixtures';
import type {
  ContractorWorkspaceState,
  DocumentKind,
  FileMetadata,
  ScreeningDocument,
  ScreeningEntry,
} from '../../domain/models/contractor';
import {
  StatusBadge,
  Feedback,
  FileMetadataList,
  FileSelector,
} from '../components/workspace-ui';

function documentMap(
  documents: ScreeningDocument[],
): Partial<Record<DocumentKind, ScreeningDocument>> {
  return Object.fromEntries(
    documents.map((document) => [document.kind, document]),
  );
}

function ScreeningRecord({
  entry,
  number,
  latest,
}: {
  entry: ScreeningEntry;
  number: number;
  latest: boolean;
}) {
  const [open, setOpen] = useState(latest);
  return (
    <details
      className={styles.record}
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>
        <strong>Record {number}</strong>
        <StatusBadge>{entry.status}</StatusBadge>
        <time dateTime={entry.date}>{entry.date}</time>
        <span>{entry.documents.length} files</span>
      </summary>
      {open && (
        <div className={styles.recordBody}>
          <p>{entry.note}</p>
          {entry.documents.map((document) => (
            <div key={document.kind} className={styles.recordFile}>
              <strong>{document.kind}</strong>
              <FileMetadataList files={[document]} />
            </div>
          ))}
        </div>
      )}
    </details>
  );
}

export function ScreeningScreen({
  workspace,
  busy,
  feedback,
  onSubmit,
}: {
  workspace: ContractorWorkspaceState;
  busy: boolean;
  feedback: string;
  onSubmit: (documents: ScreeningDocument[]) => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const pendingFocus = useRef<HTMLInputElement | null>(null);
  const [documents, setDocuments] = useState(() =>
    documentMap(workspace.screeningHistory.at(-1)?.documents ?? []),
  );
  const [errors, setErrors] = useState<Partial<Record<DocumentKind, string>>>(
    {},
  );
  const [showFeedback, setShowFeedback] = useState(true);
  const canSubmit =
    workspace.screeningStatus === 'Draft' ||
    workspace.screeningStatus === 'More information required';
  const ready = DOCUMENT_KINDS.filter((kind) => documents[kind]).length;
  useEffect(() => heading.current?.focus(), []);
  useEffect(() => {
    setDocuments(
      documentMap(workspace.screeningHistory.at(-1)?.documents ?? []),
    );
    setErrors({});
    setShowFeedback(true);
  }, [workspace.screeningHistory]);
  useEffect(() => {
    pendingFocus.current?.focus();
    pendingFocus.current = null;
  }, [errors, documents]);
  function inputFor(kind: DocumentKind) {
    return (
      form.current?.querySelectorAll<HTMLInputElement>('input[type="file"]')[
        DOCUMENT_KINDS.indexOf(kind)
      ] ?? null
    );
  }
  function choose(kind: DocumentKind, files: FileMetadata[]) {
    setShowFeedback(false);
    setErrors((current) => ({ ...current, [kind]: '' }));
    setDocuments((current) => {
      const next = { ...current };
      if (files[0]) next[kind] = { ...files[0], kind };
      else delete next[kind];
      return next;
    });
  }
  return (
    <div className={styles.screening}>
      <header className={styles.heading}>
        <h1 ref={heading} tabIndex={-1}>
          Screening
        </h1>
        <p>Credentials & review</p>
      </header>
      <section
        className={styles.summary}
        aria-label="Application status"
        data-status={workspace.screeningStatus}
      >
        <span className={styles.icon} aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <path d="m12 3 8 3v5c0 5-3.4 8.3-8 10-4.6-1.7-8-5-8-10V6l8-3Z" />
          </svg>
        </span>
        <div>
          <div className={styles.statusHeading}>
            <h2>Application</h2>
            <StatusBadge>{workspace.screeningStatus}</StatusBadge>
          </div>
          <p>{workspace.screeningNote}</p>
          {!canSubmit && <small>GawaYad manages review decisions.</small>}
        </div>
      </section>
      {feedback && showFeedback && (
        <Feedback error={feedback.startsWith('Error:')}>
          {feedback.replace(/^Error: /, '')}
        </Feedback>
      )}
      {canSubmit && (
        <form
          ref={form}
          className={styles.panel}
          aria-label="Screening documents"
          aria-busy={busy}
          onSubmit={(event) => {
            event.preventDefault();
            if (busy) return;
            setShowFeedback(true);
            const missing = DOCUMENT_KINDS.filter((kind) => !documents[kind]);
            if (missing.length) {
              pendingFocus.current = inputFor(missing[0]);
              setErrors(
                Object.fromEntries(
                  missing.map((kind) => [kind, 'Add your ' + kind + '.']),
                ),
              );
              return;
            }
            onSubmit(
              DOCUMENT_KINDS.flatMap((kind) =>
                documents[kind] ? [documents[kind]] : [],
              ),
            );
          }}
        >
          <header className={styles.panelHeading}>
            <div>
              <h2>Documents</h2>
              <p>All three documents are required.</p>
            </div>
            <span className={styles.count}>{ready} of 3 ready</span>
          </header>
          <fieldset disabled={busy} className={styles.documents}>
            <legend className={shared.visuallyHidden}>
              Required documents
            </legend>
            {DOCUMENT_KINDS.map((kind, index) => (
              <section
                key={kind}
                aria-labelledby={'screening-document-' + index}
                className={styles.document}
              >
                <div className={styles.documentHeading}>
                  <h3 id={'screening-document-' + index}>{kind}</h3>
                  <span data-ready={Boolean(documents[kind])}>
                    {documents[kind] ? 'Ready' : 'Required'}
                  </span>
                </div>
                <FileSelector
                  label={'Choose ' + kind}
                  error={errors[kind]}
                  onFiles={(files) => choose(kind, files)}
                />
                {documents[kind] && (
                  <FileMetadataList
                    files={[documents[kind]]}
                    onRemove={() => {
                      pendingFocus.current = inputFor(kind);
                      choose(kind, []);
                    }}
                  />
                )}
              </section>
            ))}
          </fieldset>
          <footer className={styles.actions}>
            <span>Files stay in this demo. Nothing is uploaded.</span>
            <button
              className={shared.primaryButton}
              type="submit"
              disabled={busy}
            >
              {busy
                ? 'Submitting…'
                : workspace.screeningStatus === 'Draft'
                  ? 'Submit for review'
                  : 'Update and resubmit'}
            </button>
          </footer>
        </form>
      )}
      <section className={styles.panel} aria-labelledby="screening-records">
        <header className={styles.panelHeading}>
          <div>
            <h2 id="screening-records">Records</h2>
            <p>Submission history & review notes</p>
          </div>
          <span className={styles.count}>
            {workspace.screeningHistory.length}{' '}
            {workspace.screeningHistory.length === 1 ? 'record' : 'records'}
          </span>
        </header>
        {workspace.screeningHistory.length ? (
          <div className={styles.records}>
            {workspace.screeningHistory.map((entry, index) => (
              <ScreeningRecord
                key={entry.date + '-' + index}
                entry={entry}
                number={index + 1}
                latest={index === workspace.screeningHistory.length - 1}
              />
            ))}
          </div>
        ) : (
          <p className={styles.empty}>No submissions yet.</p>
        )}
      </section>
    </div>
  );
}
