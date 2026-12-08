import { lazy, useEffect, useState } from 'react';
import { LazyBoundary } from '../components/lazy-boundary';
import styles from './contractor.module.scss';
import { ContractorMockService } from '../../data-access/mock-service';
import type {
  ContractorSection,
  ContractorWorkspaceState,
  DemoScenario,
  FileMetadata,
  ScreeningDocument,
} from '../../domain/models/contractor';
import { Feedback, ScreenCard } from '../components/workspace-ui';
import { OpportunitiesScreen } from './opportunities-screen';
import { ProjectsScreen } from './projects-screen';
import { OverviewScreen } from './overview-screen';
import { QuotesScreen } from './quotes-screen';
import { WorkspaceNavigation } from '../components/workspace-navigation';
const ScreeningScreen = lazy(() =>
  import('./screening-screen').then((module) => ({
    default: module.ScreeningScreen,
  })),
);
const ProfileScreen = lazy(() =>
  import('./profile-screen').then((module) => ({
    default: module.ProfileScreen,
  })),
);
const InspectionsScreen = lazy(() =>
  import('./inspections-screen').then((module) => ({
    default: module.InspectionsScreen,
  })),
);
const ClosureScreen = lazy(() =>
  import('./closure-screen').then((module) => ({
    default: module.ClosureScreen,
  })),
);
const PaymentsScreen = lazy(() =>
  import('./payments-screen').then((module) => ({
    default: module.PaymentsScreen,
  })),
);

const SCENARIOS: DemoScenario[] = [
  'Standard review',
  'Draft application',
  'More information requested',
  'Screened',
  'Rejected',
  'Opportunity unavailable',
  'Project awaiting setup',
  'Rework required',
  'Payment on hold',
  'Approved for release',
  'Paid milestone',
  'Service unavailable',
];

export function ContractorWorkspace({
  service,
  initialState,
  showPreviewTools,
  onExit,
}: {
  service: ContractorMockService;
  initialState: ContractorWorkspaceState;
  showPreviewTools: boolean;
  onExit: () => void;
}) {
  const [workspace, setWorkspace] = useState(initialState);
  const [section, setSection] = useState<ContractorSection>('Overview');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [scenarioNotice, setScenarioNotice] = useState('');
  const [scenario, setScenario] = useState(initialState.scenario);
  const [selectedProjectId, setSelectedProjectId] = useState(
    initialState.projects[0]?.id ?? '',
  );
  const [selectedMilestoneId, setSelectedMilestoneId] = useState('');
  useEffect(() => {
    service
      .getSnapshot()
      .then(setWorkspace)
      .catch((reason: unknown) => {
        setError(
          reason instanceof Error
            ? reason.message
            : 'Workspace could not be loaded.',
        );
      })
      .finally(() => setLoading(false));
  }, [service]);

  async function run(
    action: () => Promise<ContractorWorkspaceState>,
    success = '',
  ) {
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const updated = await action();
      setWorkspace(updated);
      setScenario(updated.scenario);
      if (success) setFeedback(success);
    } catch (reason) {
      setFeedback(
        `Error: ${reason instanceof Error ? reason.message : 'The mock action could not be completed.'}`,
      );
    } finally {
      setBusy(false);
    }
  }

  function navigate(next: ContractorSection) {
    setSection(next);
    setError('');
    setFeedback('');
    setLoading(true);
    service
      .getSnapshot()
      .then(setWorkspace)
      .catch((reason: unknown) => {
        setError(
          reason instanceof Error
            ? reason.message
            : 'This workspace section could not be loaded.',
        );
      })
      .finally(() => setLoading(false));
  }

  async function changeScenario(value: DemoScenario) {
    setScenario(value);
    setLoading(true);
    setError('');
    setFeedback('');
    try {
      const updated = await service.setScenario(value);
      setWorkspace(updated);
      setSelectedProjectId(updated.projects[0]?.id ?? '');
      setSelectedMilestoneId('');
      setScenarioNotice(
        `Demo fixture selected: ${value}. This represents an external state, not an approval action.`,
      );
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'Unable to load this demo scenario.',
      );
    } finally {
      setLoading(false);
    }
  }

  function submitScreening(documents: ScreeningDocument[]) {
    void run(
      () => service.submitScreening(documents),
      'Documents submitted. Status is now Pending review.',
    );
  }
  function submitQuote(
    input: Parameters<ContractorMockService['submitQuote']>[0],
  ) {
    void run(
      () => service.submitQuote(input),
      'Quotation submitted. It is now read-only.',
    );
  }
  function declineOpportunity(id: string) {
    void run(
      () => service.declineOpportunity(id),
      'Opportunity declined in the demo workspace.',
    );
  }
  function submitProgress(
    projectId: string,
    milestoneId: string,
    input: { note: string; date: string; evidence: FileMetadata[] },
  ) {
    void run(
      () => service.submitProgress(projectId, milestoneId, input),
      'Completion request submitted for review.',
    );
  }
  function submitCorrection(
    projectId: string,
    milestoneId: string,
    input: { note: string; date: string; evidence: FileMetadata[] },
  ) {
    void run(
      () => service.submitCorrection(projectId, milestoneId, input),
      'Correction evidence submitted for reinspection.',
    );
  }
  function submitFeedback(
    projectId: string,
    input: { rating: number; comments: string },
  ) {
    void run(
      () => service.submitFeedback(projectId, input),
      'Private feedback submitted. It is not a public rating.',
    );
  }

  function content() {
    if (loading)
      return (
        <ScreenCard>
          <h2>Loading workspace…</h2>
          <p role="status">
            Loading {section.toLowerCase()} data from the local mock service.
          </p>
        </ScreenCard>
      );
    if (error)
      return (
        <ScreenCard>
          <h2>Could not load this view</h2>
          <Feedback error>{error}</Feedback>
          <button
            className={styles.primaryButton}
            type="button"
            disabled={busy}
            onClick={() => navigate(section)}
          >
            Retry
          </button>
        </ScreenCard>
      );
    if (section === 'Overview')
      return <OverviewScreen workspace={workspace} onNavigate={navigate} />;
    if (section === 'Profile')
      return (
        <LazyBoundary key="profile">
          <ProfileScreen
            workspace={workspace}
            busy={busy}
            feedback={feedback || (error ? `Error: ${error}` : '')}
            onSave={(profile) => {
              void run(() => service.saveProfile(profile), 'Profile saved.');
            }}
          />
        </LazyBoundary>
      );
    if (section === 'Screening')
      return (
        <LazyBoundary key="screening">
          <ScreeningScreen
            workspace={workspace}
            busy={busy}
            feedback={feedback || (error ? `Error: ${error}` : '')}
            onSubmit={submitScreening}
          />
        </LazyBoundary>
      );
    if (section === 'Opportunities')
      return (
        <OpportunitiesScreen
          workspace={workspace}
          busy={busy}
          feedback={feedback || (error ? `Error: ${error}` : '')}
          onQuote={submitQuote}
          onDecline={declineOpportunity}
          onRetry={() => navigate('Opportunities')}
        />
      );
    if (section === 'Quotations') return <QuotesScreen workspace={workspace} />;
    if (section === 'Projects')
      return (
        <ProjectsScreen
          workspace={workspace}
          selectedProjectId={selectedProjectId}
          setSelectedProjectId={setSelectedProjectId}
          selectedMilestoneId={selectedMilestoneId}
          setSelectedMilestoneId={setSelectedMilestoneId}
          busy={busy}
          feedback={feedback || (error ? `Error: ${error}` : '')}
          onProgress={submitProgress}
        />
      );
    if (section === 'Inspections')
      return (
        <LazyBoundary key="inspections">
          <InspectionsScreen
            workspace={workspace}
            projectId={selectedProjectId}
            setProjectId={setSelectedProjectId}
            busy={busy}
            feedback={feedback || (error ? `Error: ${error}` : '')}
            onCorrection={submitCorrection}
          />
        </LazyBoundary>
      );
    if (section === 'Payments')
      return (
        <LazyBoundary key="payments">
          <PaymentsScreen workspace={workspace} />
        </LazyBoundary>
      );
    return (
      <LazyBoundary key="closure">
        <ClosureScreen
          workspace={workspace}
          busy={busy}
          feedback={feedback || (error ? `Error: ${error}` : '')}
          onFeedback={submitFeedback}
        />
      </LazyBoundary>
    );
  }

  const businessName =
    workspace.profile.businessName || workspace.profile.identity.name;
  const initials = businessName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
  return (
    <div className={styles.workspace}>
      <aside className={styles.sidebar}>
        <a
          className={styles.brand}
          href="#"
          onClick={(event) => {
            event.preventDefault();
            navigate('Overview');
          }}
        >
          <img
            src="/gawa-yad-logo.jpeg"
            alt="GawaYad logo"
            width="32"
            height="32"
          />
          <span>GawaYad</span>
        </a>
        <WorkspaceNavigation section={section} onNavigate={navigate} />
        <div className={styles.sidebarBottom}>
          <p>Demo workspace · Mock records</p>
          <button type="button" className={styles.textButton} onClick={onExit}>
            Exit demo
          </button>
        </div>
      </aside>
      <header className={styles.topbar}>
        <div className={styles.pageIntro}>
          <strong>{section}</strong>
        </div>
        <div className={styles.businessIdentity}>
          <span className={styles.businessInitials} aria-hidden="true">
            {initials}
          </span>
          <span className={styles.businessDetails}>
            <strong>{businessName}</strong>
            <small>Contractor</small>
          </span>
        </div>
      </header>
      <div className={styles.demoBanner} role="note">
        <strong>Demo data only.</strong> Statuses are mock, not contractor
        approval or payment actions. Changes reset on reload; files are not
        uploaded and no payments are processed.
      </div>
      {showPreviewTools && (
        <details className={styles.scenarioTools}>
          <summary>Developer preview · External fixture states only</summary>
          <div className={styles.scenarioBar}>
            <label htmlFor="demo-scenario">Mock external-state scenario</label>
            <select
              id="demo-scenario"
              value={scenario}
              onChange={(event) =>
                void changeScenario(event.currentTarget.value as DemoScenario)
              }
            >
              {SCENARIOS.map((entry) => (
                <option key={entry} value={entry}>
                  {entry}
                </option>
              ))}
            </select>
            <span>
              Fixtures simulate GawaYad, inspector or payment records; they do
              not grant contractor approval authority.
            </span>
          </div>
        </details>
      )}
      {scenarioNotice && (
        <p className={styles.success} role="status" aria-live="polite">
          {scenarioNotice}
        </p>
      )}
      <div className={styles.workspaceLayout}>
        <main className={styles.main}>
          {busy && (
            <p className={styles.success} role="status" aria-live="polite">
              Mock submission in progress… No files are being uploaded.
            </p>
          )}
          {content()}
        </main>
      </div>
      <footer className={styles.footer}>
        GawaYad contractor preview · All status and payment records are mock
        fixtures.
      </footer>
    </div>
  );
}
