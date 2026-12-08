import { lazy, useState, type FormEvent } from 'react';
import { AccountLayout } from './ui/components/account-layout';
import { AccountPanel } from './ui/components/account-panel';
import { LazyBoundary } from './ui/components/lazy-boundary';
import { ContractorMockService } from './data-access/mock-service';
import type { ContractorWorkspaceState } from './domain/models/contractor';
import type { AccountResult } from './domain/models/account';
import { mapSignupInput } from './domain/utils/map-signup-input';
import { validateAccount } from './domain/utils/validate-account';

const ContractorWorkspace = lazy(() =>
  import('./ui/screens/contractor-workspace').then((module) => ({
    default: module.ContractorWorkspace,
  })),
);

const PREVIEW_QUERY = 'preview';

function useDemoAccountFlow(
  service: ContractorMockService,
  enterWorkspace: (workspace: ContractorWorkspaceState) => void,
) {
  const [flow, setFlow] = useState<AccountResult>({
    mode: 'login',
    status: '',
  });
  const [busy, setBusy] = useState(false);
  function changeMode(mode: 'login' | 'signup') {
    setFlow({ mode, status: '' });
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const valid = form.checkValidity();
    const signupInput = flow.mode === 'signup' ? mapSignupInput(values) : null;
    const validation = validateAccount(
      {
        password: signupInput?.password ?? String(values.get('password') ?? ''),
        valid,
        name: signupInput?.name ?? String(values.get('name') ?? ''),
        city: signupInput?.city ?? String(values.get('city') ?? ''),
        phone: signupInput?.phone ?? String(values.get('phone') ?? ''),
      },
      flow.mode,
    );
    if (validation.status) {
      if (validation.reportValidity) form.reportValidity();
      setFlow({ ...flow, status: validation.status });
      return;
    }
    if (flow.mode === 'signup' && signupInput) {
      setBusy(true);
      setFlow({ ...flow, status: 'Creating a demo contractor profile…' });
      try {
        const workspace = await service.register({
          name: signupInput.name,
          email: signupInput.email,
          phone: signupInput.phone,
          city: signupInput.city,
        });
        form.reset();
        enterWorkspace(workspace);
      } catch (reason) {
        setFlow({
          ...flow,
          status:
            reason instanceof Error
              ? reason.message
              : 'Demo registration failed. Try again.',
        });
      } finally {
        setBusy(false);
      }
      return;
    }
    if (flow.mode === 'login') {
      setBusy(true);
      setFlow({ ...flow, status: 'Checking demo sign-in…' });
      await new Promise((resolve) => setTimeout(resolve, 120));
      setFlow({
        ...flow,
        status:
          'Sign-in unavailable: this preview has no authentication service. Try the contractor demo workspace instead.',
      });
      setBusy(false);
      return;
    }
    setFlow({
      ...flow,
      status: 'Please check the required fields and try again.',
    });
  }

  async function tryContractorDemo() {
    if (busy) return;
    setBusy(true);
    setFlow((current) => ({
      ...current,
      status: 'Loading the contractor demo workspace…',
    }));
    try {
      const workspace = await service.openDemoWorkspace();
      enterWorkspace(workspace);
    } catch (reason) {
      setFlow((current) => ({
        ...current,
        status:
          reason instanceof Error
            ? reason.message
            : 'Demo workspace could not be opened.',
      }));
    } finally {
      setBusy(false);
    }
  }
  return { ...flow, busy, changeMode, submit, tryContractorDemo };
}

export function App() {
  const [service] = useState(() => new ContractorMockService());
  const [workspace, setWorkspace] = useState<ContractorWorkspaceState | null>(
    null,
  );
  const [focusVersion, setFocusVersion] = useState(0);
  const { mode, status, busy, changeMode, submit, tryContractorDemo } =
    useDemoAccountFlow(service, setWorkspace);
  const showPreviewTools =
    new URLSearchParams(window.location.search).get(PREVIEW_QUERY) === '1';
  if (workspace) {
    return (
      <LazyBoundary>
        <ContractorWorkspace
          service={service}
          initialState={workspace}
          showPreviewTools={showPreviewTools}
          onExit={() => {
            setWorkspace(null);
            changeMode('login');
            setFocusVersion((version) => version + 1);
          }}
        />
      </LazyBoundary>
    );
  }
  return (
    <AccountLayout>
      <AccountPanel
        mode={mode}
        status={status}
        busy={busy}
        focusVersion={focusVersion}
        onModeChange={changeMode}
        onSubmit={submit}
        onTryContractorDemo={tryContractorDemo}
      />
    </AccountLayout>
  );
}

export default App;
