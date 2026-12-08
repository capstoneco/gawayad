import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import App from '../../app';
import { createInitialState } from '../../domain/constants/contractor-fixtures';
import { ProjectsScreen } from './projects-screen';

function renderApp(path = '/?preview=1') {
  window.history.replaceState({}, '', path);
  return render(
    <BrowserRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <App />
    </BrowserRouter>,
  );
}

async function enterDemo() {
  fireEvent.click(screen.getByRole('button', { name: /try contractor demo/i }));
  await waitFor(() => expect(screen.getByText(/demo data only/i)).toBeTruthy());
  await waitFor(() =>
    expect(screen.queryByText(/loading workspace/i)).toBeNull(),
  );
}

async function openSection(name: string, heading: RegExp) {
  fireEvent.click(
    screen.getByRole('button', { name: new RegExp(`^${name}$`, 'i') }),
  );
  await waitFor(() =>
    expect(
      screen.getByRole('heading', { level: 1, name: heading }),
    ).toBeTruthy(),
  );
  expect(document.activeElement).toBe(
    screen.getByRole('heading', { level: 1, name: heading }),
  );
}

function selectScenario(scenario: string) {
  fireEvent.change(screen.getByLabelText(/mock external-state scenario/i), {
    target: { value: scenario },
  });
}

function selectFile(label: string, filename: string, type: string) {
  fireEvent.change(screen.getByLabelText(new RegExp(label, 'i')), {
    target: { files: [new File(['demo metadata'], filename, { type })] },
  });
}

function projectCard(title: string) {
  const heading = screen.getByRole('heading', { level: 2, name: title });
  const card = heading.closest('article');
  if (!card) throw new Error(`Project card not found for "${title}".`);
  return within(card);
}

function opportunityCard(title: string) {
  const heading = screen.getByRole('heading', { level: 2, name: title });
  const card = heading.closest('article');
  if (!card) throw new Error(`Opportunity card not found for "${title}".`);
  return within(card);
}

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

describe('Contractor workspace acceptance flows', () => {
  it('opens the mobile navigation disclosure, closes on Escape and returns focus to Menu', async () => {
    renderApp();
    await enterDemo();
    const menu = screen.getByRole('button', { name: 'Menu' });

    expect(menu.getAttribute('aria-expanded')).toBe('false');
    expect(menu.getAttribute('aria-controls')).toBe(
      'contractor-workspace-navigation',
    );
    fireEvent.click(menu);
    expect(menu.getAttribute('aria-expanded')).toBe('true');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(menu);

    fireEvent.click(menu);
    fireEvent.click(screen.getByRole('button', { name: /^Opportunities$/ }));
    await waitFor(() =>
      expect(
        screen.getByRole('heading', { level: 1, name: /my opportunities/i }),
      ).toBeTruthy(),
    );
    expect(menu.getAttribute('aria-expanded')).toBe('false');
  });

  it('shows data-backed dashboard summaries and routes dashboard actions to existing destinations', async () => {
    renderApp();
    await enterDemo();

    expect(screen.getByText('Complete')).toBeTruthy();
    expect(screen.getByText('Pending review')).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Your next step' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: /view my opportunities/i }),
    ).toBeTruthy();
    expect(
      screen.getByText(/^Active projects:/).parentElement?.textContent,
    ).toMatch(/1/);
    expect(
      screen.getByRole('button', {
        name: /my opportunities\s*\(\s*2\s*\)/i,
      }),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /^My opportunities/i }));
    await waitFor(() =>
      expect(
        screen.getByRole('heading', { level: 1, name: /my opportunities/i }),
      ).toBeTruthy(),
    );

    fireEvent.click(screen.getByRole('button', { name: /^overview$/i }));
    await waitFor(() =>
      expect(
        screen.getByRole('heading', {
          level: 1,
          name: /contractor dashboard/i,
        }),
      ).toBeTruthy(),
    );
    fireEvent.click(screen.getByRole('button', { name: /^Projects$/i }));
    await waitFor(() =>
      expect(
        screen.getByRole('heading', { level: 1, name: /^my projects$/i }),
      ).toBeTruthy(),
    );
    expect(
      screen.getAllByRole('button', { name: /^Manage milestones$/i }),
    ).toHaveLength(2);
    expect(
      screen.queryByRole('link', { name: /open signed agreement/i }),
    ).toBeNull();
    fireEvent.click(
      projectCard('Sampaguita family home').getByRole('button', {
        name: /^Manage milestones$/i,
      }),
    );
    await waitFor(() =>
      expect(
        screen.getByRole('heading', {
          level: 2,
          name: 'Sampaguita family home',
        }),
      ).toBeTruthy(),
    );
    expect(
      (screen.getByLabelText(/assigned project/i) as HTMLSelectElement).value,
    ).toBe('project-sampaguita');

    fireEvent.click(screen.getByRole('button', { name: /^Closure$/i }));
    await waitFor(() =>
      expect(
        screen.getByRole('heading', {
          level: 1,
          name: /^Closure$/i,
        }),
      ).toBeTruthy(),
    );
  });

  it('filters assigned projects by status and search, preserving the list state after details', async () => {
    renderApp();
    await enterDemo();
    await openSection('Projects', /^My projects$/i);

    fireEvent.click(screen.getByRole('button', { name: 'Closed' }));
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Lilac bungalow extension',
      }),
    ).toBeTruthy();
    expect(
      screen.queryByRole('heading', {
        level: 2,
        name: 'Sampaguita family home',
      }),
    ).toBeNull();

    fireEvent.change(
      screen.getByRole('searchbox', { name: /search assigned projects/i }),
      {
        target: { value: 'SAMPAGUITA' },
      },
    );
    expect(screen.getByRole('status').textContent).toMatch(
      /no assigned projects match/i,
    );

    fireEvent.click(screen.getByRole('button', { name: 'All projects' }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'Sampaguita family home' }),
    ).toBeTruthy();
    fireEvent.click(
      projectCard('Sampaguita family home').getByRole('button', {
        name: /^Manage milestones$/i,
      }),
    );
    expect(
      screen.getByRole('heading', { level: 2, name: 'Sampaguita family home' }),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Back to projects/i }));
    expect(
      (
        screen.getByRole('searchbox', {
          name: /search assigned projects/i,
        }) as HTMLInputElement
      ).value,
    ).toBe('SAMPAGUITA');
    expect(
      screen
        .getByRole('button', { name: 'All projects' })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    expect(
      screen.queryByRole('heading', {
        level: 2,
        name: 'Lilac bungalow extension',
      }),
    ).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Closed' }));
    fireEvent.click(screen.getByRole('button', { name: /clear filters/i }));
    expect(
      (
        screen.getByRole('searchbox', {
          name: /search assigned projects/i,
        }) as HTMLInputElement
      ).value,
    ).toBe('');
    expect(
      screen
        .getByRole('button', { name: 'All projects' })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Lilac bungalow extension',
      }),
    ).toBeTruthy();
    fireEvent.change(
      screen.getByRole('searchbox', { name: /search assigned projects/i }),
      { target: { value: 'Pampanga' } },
    );
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Sampaguita family home',
      }),
    ).toBeTruthy();
  });

  it('filters by milestone holds without changing the assigned project status', async () => {
    renderApp();
    await enterDemo();
    selectScenario('Payment on hold');
    await waitFor(() =>
      expect(
        screen.getByText(/Demo fixture selected: Payment on hold/i),
      ).toBeTruthy(),
    );
    await openSection('Projects', /^My projects$/i);
    fireEvent.click(screen.getByRole('button', { name: 'Milestone on hold' }));

    const activeProject = projectCard('Sampaguita family home');
    expect(activeProject.getByText('Active', { exact: true })).toBeTruthy();
    expect(
      activeProject.getByText('Milestone on hold / dispute', { exact: true }),
    ).toBeTruthy();
    expect(
      screen.queryByRole('heading', {
        level: 2,
        name: 'Lilac bungalow extension',
      }),
    ).toBeNull();
  });

  it('distinguishes an empty assignment list from a search with no matches and offers a reset', async () => {
    const app = renderApp();
    await enterDemo();
    await openSection('Projects', /^My projects$/i);
    fireEvent.change(
      screen.getByRole('searchbox', { name: /search assigned projects/i }),
      {
        target: { value: 'no matching project' },
      },
    );
    expect(screen.getByRole('status').textContent).toMatch(
      /no assigned projects match/i,
    );
    fireEvent.click(screen.getByRole('button', { name: /clear filters/i }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'Sampaguita family home' }),
    ).toBeTruthy();

    app.unmount();
    render(
      <ProjectsScreen
        workspace={{ ...createInitialState(), projects: [] }}
        selectedProjectId=""
        setSelectedProjectId={jest.fn()}
        selectedMilestoneId=""
        setSelectedMilestoneId={jest.fn()}
        busy={false}
        feedback=""
        onProgress={jest.fn()}
      />,
    );
    expect(
      screen.getByRole('heading', { name: /no assigned projects/i }),
    ).toBeTruthy();
    expect(screen.queryByRole('searchbox')).toBeNull();
  });

  it('opens a closed project from its card and keeps completion and paid evidence read-only', async () => {
    renderApp();
    await enterDemo();
    await openSection('Projects', /^My projects$/i);
    fireEvent.click(
      projectCard('Lilac bungalow extension').getByRole('button', {
        name: /^Manage milestones$/i,
      }),
    );
    expect(
      (screen.getByLabelText(/assigned project/i) as HTMLSelectElement).value,
    ).toBe('project-lilac');
    expect(document.activeElement).toBe(
      screen.getByRole('heading', {
        level: 2,
        name: 'Lilac bungalow extension',
      }),
    );
    expect(
      (
        screen.getByRole('button', {
          name: /project not active/i,
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
    fireEvent.click(
      within(screen.getByRole('row', { name: /Final turnover/ })).getByRole(
        'button',
        { name: /view details/i },
      ),
    );
    expect(screen.getByText(/Paid milestones are read-only/i)).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: /submit completion request/i }),
    ).toBeNull();
  });

  it('does not describe an unconfigured project as fully paid', () => {
    const workspace = createInitialState();
    const project = { ...workspace.projects[0], milestones: [] };
    render(
      <ProjectsScreen
        workspace={{ ...workspace, projects: [project] }}
        selectedProjectId={project.id}
        setSelectedProjectId={jest.fn()}
        selectedMilestoneId=""
        setSelectedMilestoneId={jest.fn()}
        busy={false}
        feedback=""
        onProgress={jest.fn()}
      />,
    );
    expect(screen.getByText('No milestones configured')).toBeTruthy();
    expect(screen.queryByText('All milestones paid')).toBeNull();
  });

  it('routes the dashboard next step to Screening when more information is requested', async () => {
    renderApp();
    await enterDemo();
    selectScenario('More information requested');
    await waitFor(() =>
      expect(
        screen.getByText(/Demo fixture selected: More information requested/i),
      ).toBeTruthy(),
    );
    expect(
      screen.queryByRole('button', { name: /view my opportunities/i }),
    ).toBeNull();
    fireEvent.click(
      screen.getByRole('button', { name: 'Review screening documents' }),
    );
    await waitFor(() =>
      expect(
        screen.getByRole('heading', {
          level: 1,
          name: /^Screening$/i,
        }),
      ).toBeTruthy(),
    );
    expect(
      screen.getByRole('button', { name: /update and resubmit/i }),
    ).toBeTruthy();
  });

  it('CTR-FE-01: creates a Draft profile, reports duplicate email inline, and preserves entered values', async () => {
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: /^sign up$/i }));
    fireEvent.change(screen.getByLabelText('Full name'), {
      target: { value: 'Demo Builder' },
    });
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'registered.contractor@example.invalid' },
    });
    fireEvent.change(screen.getByLabelText('Phone number'), {
      target: { value: '09175550132' },
    });
    fireEvent.change(screen.getByLabelText('City'), {
      target: { value: 'Quezon City' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'temporary-demo-password' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /create contractor profile/i }),
    );
    await waitFor(() =>
      expect(screen.getByRole('status').textContent).toMatch(
        /already registered/i,
      ),
    );
    expect(
      (screen.getByLabelText('Email address') as HTMLInputElement).value,
    ).toBe('registered.contractor@example.invalid');
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'fresh.builder@example.invalid' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /create contractor profile/i }),
    );
    await waitFor(() =>
      expect(
        screen.getByRole('heading', {
          name: /contractor dashboard/i,
        }),
      ).toBeTruthy(),
    );
    expect(screen.getByText(/demo data only/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^screening$/i }));
    await waitFor(() =>
      expect(
        screen.getByText(/Complete your profile and submit/i),
      ).toBeTruthy(),
    );
    expect(window.sessionStorage.length).toBe(0);
    expect(window.localStorage.length).toBe(0);
  });

  it('CTR-FE-02: saves and cancels grouped profile edits with explicit success feedback', async () => {
    renderApp();
    await enterDemo();
    await openSection('Profile', /^Profile$/i);
    fireEvent.click(screen.getByRole('tab', { name: 'Business' }));
    const businessName = screen.getByLabelText(
      /business name/i,
    ) as HTMLInputElement;
    fireEvent.change(businessName, {
      target: { value: 'Updated Demo Builders' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save profile/i }));
    await waitFor(() =>
      expect(screen.getByRole('status').textContent).toMatch(/profile saved/i),
    );
    expect(
      (screen.getByLabelText(/business name/i) as HTMLInputElement).value,
    ).toBe('Updated Demo Builders');
    fireEvent.change(screen.getByLabelText(/business name/i), {
      target: { value: 'Unsaved name' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^cancel$/i }));
    expect(
      (screen.getByLabelText(/business name/i) as HTMLInputElement).value,
    ).toBe('Updated Demo Builders');
    fireEvent.click(screen.getByRole('tab', { name: 'Service areas' }));
    expect(screen.getByText(/NCR/)).toBeTruthy();
    expect(screen.getByText(/Central Luzon/)).toBeTruthy();
    expect(screen.getByText(/CALABARZON/)).toBeTruthy();
  });

  it('keeps invalid profile examples editable and restores the saved version on cancel', async () => {
    renderApp();
    await enterDemo();
    await openSection('Profile', /^Profile$/i);
    fireEvent.click(screen.getByRole('tab', { name: 'Projects' }));
    fireEvent.click(
      screen.getByRole('button', { name: /add project example/i }),
    );
    const descriptions = screen.getAllByLabelText(/project description/i);
    fireEvent.change(descriptions[descriptions.length - 1], {
      target: { value: 'Unfinished example' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save profile/i }));
    await waitFor(() =>
      expect(screen.getByText(/each project example needs/i)).toBeTruthy(),
    );
    expect(screen.getByLabelText(/business name/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^cancel$/i }));
    expect(screen.queryByDisplayValue('Unfinished example')).toBeNull();
  });

  it('CTR-FE-03/04: validates metadata-only documents, submits, and retains follow-up history without exposing decisions', async () => {
    renderApp();
    await enterDemo();
    selectScenario('Draft application');
    await waitFor(() =>
      expect(
        screen.getByText(/Demo fixture selected: Draft application/i),
      ).toBeTruthy(),
    );
    await openSection('Screening', /^Screening$/i);
    fireEvent.click(screen.getByRole('button', { name: /submit for review/i }));
    expect(screen.getAllByRole('alert')).toHaveLength(3);
    expect(document.activeElement).toBe(
      screen.getByLabelText(/Choose PCAB license/i),
    );
    selectFile('Choose PCAB license', 'fake.exe', 'application/octet-stream');
    expect(screen.getByText(/Choose a PDF, JPEG or PNG file/i)).toBeTruthy();
    selectFile('Choose PCAB license', 'pcab.pdf', 'application/pdf');
    selectFile('Choose DTI/SEC registration', 'registration.jpg', 'image/jpeg');
    selectFile('Choose Government ID', 'identity.png', 'image/png');
    expect(screen.getByText(/pcab\.pdf/)).toBeTruthy();
    fireEvent.click(screen.getAllByRole('button', { name: /remove/i })[1]);
    expect(screen.queryByText(/registration\.jpg/)).toBeNull();
    selectFile('Choose DTI/SEC registration', 'registration.jpg', 'image/jpeg');
    fireEvent.click(screen.getByRole('button', { name: /submit for review/i }));
    await waitFor(() =>
      expect(screen.getByText(/Your documents were submitted/i)).toBeTruthy(),
    );
    expect(screen.getAllByText(/^Pending review$/).length).toBeGreaterThan(0);
    expect(
      screen.queryByRole('button', { name: /approve|reject/i }),
    ).toBeNull();
    selectScenario('More information requested');
    await waitFor(() =>
      expect(
        screen.getAllByText(/clearer government ID/i).length,
      ).toBeGreaterThan(0),
    );
    expect(
      screen.getByRole('button', { name: /update and resubmit/i }),
    ).toBeTruthy();
    fireEvent.click(
      screen.getByRole('button', { name: /update and resubmit/i }),
    );
    await waitFor(() =>
      expect(screen.getByText(/Your documents were submitted/i)).toBeTruthy(),
    );
    fireEvent.click(screen.getByText('Record 1'));
    await waitFor(() =>
      expect(
        screen.getAllByText(/Documents submitted for GawaYad review/i).length,
      ).toBeGreaterThan(1),
    );
    expect(
      screen.getAllByText(/clearer government ID/i).length,
    ).toBeGreaterThan(0);
  });

  it('CTR-FE-03: keeps the previously selected screening document when a replacement file is invalid', async () => {
    renderApp();
    await enterDemo();
    selectScenario('Draft application');
    await openSection('Screening', /^Screening$/i);

    selectFile('Choose PCAB license', 'pcab.pdf', 'application/pdf');
    selectFile('Choose PCAB license', 'pcab.exe', 'application/octet-stream');

    expect(screen.getByText(/Choose a PDF, JPEG or PNG file/i)).toBeTruthy();
    expect(screen.getByText(/pcab\.pdf/)).toBeTruthy();
  });

  it('CTR-FE-05/06: shows assigned opportunity scope, validates and submits an immutable quotation', async () => {
    renderApp();
    await enterDemo();
    await openSection('Opportunities', /^My opportunities$/i);
    expect(
      screen.getByText(/Shortlisted work for your contractor profile/i),
    ).toBeTruthy();
    fireEvent.click(
      opportunityCard('Two-storey home renovation').getByRole('button', {
        name: 'Details',
      }),
    );
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Two-storey home renovation',
      }),
    ).toBeTruthy();
    expect(
      screen.getByRole('link', { name: /demo scope brief/i }),
    ).toBeTruthy();
    expect(screen.queryByLabelText(/quoted price/i)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Prepare quote' }));
    fireEvent.change(await screen.findByLabelText(/quoted price/i), {
      target: { value: '1950000' },
    });
    fireEvent.change(screen.getByLabelText(/Inclusions/i), {
      target: { value: 'Kitchen and bath work' },
    });
    fireEvent.change(screen.getByLabelText(/Exclusions/i), {
      target: { value: 'Furniture and permits' },
    });
    fireEvent.change(screen.getByLabelText(/Proposed start date/i), {
      target: { value: '2027-02-15' },
    });
    fireEvent.change(screen.getByLabelText(/Proposed end date/i), {
      target: { value: '2027-07-15' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /review and submit quotation/i }),
    );
    fireEvent.click(screen.getByRole('button', { name: /confirm submit/i }));
    await waitFor(() =>
      expect(
        screen.getByText(/quotation submitted\. It is now read-only/i),
      ).toBeTruthy(),
    );
    expect(screen.queryByLabelText(/quoted price/i)).toBeNull();
    await openSection('Quotations', /^My quotations$/i);
    expect(screen.getByText('₱1,950,000')).toBeTruthy();
    expect(screen.getByText(/read-only in this MVP/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^overview$/i }));
    await waitFor(() =>
      expect(
        screen.getByRole('heading', {
          level: 1,
          name: /contractor dashboard/i,
        }),
      ).toBeTruthy(),
    );
    expect(
      screen.getByRole('button', {
        name: /my opportunities\s*\(\s*2\s*\)/i,
      }),
    ).toBeTruthy();
    selectScenario('Opportunity unavailable');
    await waitFor(() =>
      expect(
        screen.getByText(/Demo fixture selected: Opportunity unavailable/i),
      ).toBeTruthy(),
    );
    await openSection('Opportunities', /^My opportunities$/i);
    expect(screen.getByText(/No available opportunities/i)).toBeTruthy();
    expect(screen.queryByText(/public project search/i)).toBeTruthy();
  });

  it('searches and filters only assigned opportunities and restores filters after details', async () => {
    renderApp();
    await enterDemo();
    await openSection('Opportunities', /^My opportunities$/i);

    expect(screen.getByText('Showing 2 of 2 opportunities')).toBeTruthy();
    expect(
      opportunityCard('Two-storey home renovation').getByText(
        'Home renovation',
      ),
    ).toBeTruthy();
    expect(
      opportunityCard('Single-storey family home build').getByText('New build'),
    ).toBeTruthy();

    fireEvent.change(
      screen.getByRole('searchbox', { name: /search opportunities/i }),
      {
        target: { value: 'roof drainage' },
      },
    );
    fireEvent.change(screen.getByLabelText('Location'), {
      target: { value: 'Quezon City, NCR' },
    });
    fireEvent.change(screen.getByLabelText('Project type'), {
      target: { value: 'Home renovation' },
    });
    expect(screen.getByText('Showing 1 of 2 opportunities')).toBeTruthy();
    fireEvent.click(
      opportunityCard('Two-storey home renovation').getByRole('button', {
        name: 'Details',
      }),
    );
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Two-storey home renovation',
      }),
    ).toBe(document.activeElement);
    fireEvent.click(
      screen.getByRole('button', { name: /back to opportunities/i }),
    );
    expect(document.activeElement).toBe(
      screen.getByRole('searchbox', { name: /search opportunities/i }),
    );

    expect(
      (
        screen.getByRole('searchbox', {
          name: /search opportunities/i,
        }) as HTMLInputElement
      ).value,
    ).toBe('roof drainage');
    expect((screen.getByLabelText('Location') as HTMLSelectElement).value).toBe(
      'Quezon City, NCR',
    );
    expect(
      (screen.getByLabelText('Project type') as HTMLSelectElement).value,
    ).toBe('Home renovation');
    fireEvent.click(screen.getByRole('button', { name: /clear filters/i }));
    expect(screen.getByText('Showing 2 of 2 opportunities')).toBeTruthy();
  });

  it('matches opportunity search case-insensitively on title, location and scope and shows a reset for no matches', async () => {
    renderApp();
    await enterDemo();
    await openSection('Opportunities', /^My opportunities$/i);
    const search = screen.getByRole('searchbox', {
      name: /search opportunities/i,
    });
    const search_for = (value: string) =>
      fireEvent.change(search, { target: { value } });

    search_for('SINGLE-STOREY');
    expect(screen.getByText('Showing 1 of 2 opportunities')).toBeTruthy();
    expect(opportunityCard('Single-storey family home build')).toBeTruthy();
    search_for('pampanga');
    expect(screen.getByText('Showing 1 of 2 opportunities')).toBeTruthy();
    search_for('ROOF DRAINAGE');
    expect(screen.getByText('Showing 1 of 2 opportunities')).toBeTruthy();
    expect(opportunityCard('Two-storey home renovation')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Project type'), {
      target: { value: 'New build' },
    });
    expect(screen.getByText('Showing 0 of 2 opportunities')).toBeTruthy();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'No matching opportunities',
      }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /clear filters/i }));
    expect(screen.getByText('Showing 2 of 2 opportunities')).toBeTruthy();
  });

  it('opens the quote action at its form without leaking a draft to another opportunity', async () => {
    renderApp();
    await enterDemo();
    await openSection('Opportunities', /^My opportunities$/i);

    fireEvent.click(
      opportunityCard('Two-storey home renovation').getByRole('button', {
        name: 'Quote',
      }),
    );
    const firstPrice = (await screen.findByLabelText(
      /quoted price/i,
    )) as HTMLInputElement;
    expect(document.activeElement).toBe(firstPrice);
    fireEvent.change(firstPrice, { target: { value: '1950000' } });
    fireEvent.click(
      screen.getByRole('button', { name: /back to opportunities/i }),
    );

    fireEvent.click(
      opportunityCard('Single-storey family home build').getByRole('button', {
        name: 'Quote',
      }),
    );
    const secondPrice = (await screen.findByLabelText(
      /quoted price/i,
    )) as HTMLInputElement;
    expect(secondPrice.value).toBe('');
    expect(document.activeElement).toBe(secondPrice);

    fireEvent.change(screen.getByLabelText(/quoted price/i), {
      target: { value: '3200000' },
    });
    fireEvent.change(screen.getByLabelText(/Inclusions/i), {
      target: { value: 'Structure, roofing and finishes' },
    });
    fireEvent.change(screen.getByLabelText(/Exclusions/i), {
      target: { value: 'Loose furniture' },
    });
    fireEvent.change(screen.getByLabelText(/Proposed start date/i), {
      target: { value: '2027-03-01' },
    });
    fireEvent.change(screen.getByLabelText(/Proposed end date/i), {
      target: { value: '2027-09-13' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /review and submit quotation/i }),
    );
    fireEvent.click(screen.getByRole('button', { name: /confirm submit/i }));
    await waitFor(() =>
      expect(screen.getByText(/This response is read-only/i)).toBeTruthy(),
    );
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Single-storey family home build',
      }),
    ).toBe(document.activeElement);
    expect(screen.getByText('Submitted')).toBeTruthy();
    expect(
      screen.getByText('Build the structural shell and roofing'),
    ).toBeTruthy();
    expect(
      screen.getByRole('link', { name: /demo scope brief/i }),
    ).toBeTruthy();
    expect(screen.getByText('₱3,200,000')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Prepare quote' })).toBeNull();
    expect(screen.queryByLabelText(/quoted price/i)).toBeNull();
    fireEvent.click(
      screen.getByRole('button', { name: /back to opportunities/i }),
    );
    expect(
      opportunityCard('Two-storey home renovation').getByRole('button', {
        name: 'Quote',
      }),
    ).toBeTruthy();
    expect(
      opportunityCard('Single-storey family home build').getByRole('button', {
        name: 'View response',
      }),
    ).toBeTruthy();
  });

  it('CTR-FE-07/08/10: displays assigned project, submits dated evidence and keeps payment controls read-only', async () => {
    renderApp();
    await enterDemo();
    await openSection('Projects', /^My projects$/i);
    fireEvent.click(
      projectCard('Sampaguita family home').getByRole('button', {
        name: /^Manage milestones$/i,
      }),
    );
    expect(
      screen.getByRole('link', { name: /open signed agreement/i }),
    ).toBeTruthy();
    const row = screen.getByRole('row', { name: /Interior finishes/ });
    fireEvent.click(within(row).getByRole('button', { name: /view details/i }));
    fireEvent.change(screen.getByLabelText(/Progress summary/i), {
      target: { value: 'Room finishes are ready for inspection.' },
    });
    selectFile('Progress photo evidence', 'progress.jpg', 'image/jpeg');
    fireEvent.click(
      screen.getByRole('button', { name: /submit completion request/i }),
    );
    await waitFor(() =>
      expect(
        screen.getByText(/completion request submitted for review/i),
      ).toBeTruthy(),
    );
    expect(screen.getByText(/Awaiting homeowner review/)).toBeTruthy();
    selectScenario('Payment on hold');
    await waitFor(() =>
      expect(
        screen.getByText(/Demo fixture selected: Payment on hold/i),
      ).toBeTruthy(),
    );
    await openSection('Payments', /^Payments$/i);
    expect(screen.getByText(/Read-only mock records/i)).toBeTruthy();
    expect(screen.getByText(/On hold \/ dispute/)).toBeTruthy();
    selectScenario('Approved for release');
    await waitFor(() =>
      expect(
        screen.getByText(/Demo fixture selected: Approved for release/i),
      ).toBeTruthy(),
    );
    expect(screen.getAllByText(/Approved for release/).length).toBeGreaterThan(
      0,
    );
    const confirmedRow = within(
      screen.getByRole('row', { name: /Site preparation & foundation/ }),
    );
    expect(confirmedRow.getAllByText('₱590,000')).toHaveLength(2);
    expect(confirmedRow.getByText('2026-10-13')).toBeTruthy();
    expect(
      screen.queryByRole('button', {
        name: /approve|clear dispute|mark paid/i,
      }),
    ).toBeNull();
  });

  it('CTR-FE-09: exposes deficiencies and accepts correction evidence only for a mock rework case', async () => {
    renderApp();
    await enterDemo();
    selectScenario('Rework required');
    await waitFor(() =>
      expect(
        screen.getByText(/Demo fixture selected: Rework required/i),
      ).toBeTruthy(),
    );
    await openSection('Inspections', /^Inspections$/i);
    expect(
      screen.getByText(/Add the specified bracket at the stair landing/i),
    ).toBeTruthy();
    expect(
      screen.getByText(
        /Install the bracket and attach a clear close-up photo/i,
      ),
    ).toBeTruthy();
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Add corrections for Structural framing',
      }),
    );
    fireEvent.change(
      screen.getByLabelText(/Correction summary for Structural framing/i),
      { target: { value: 'Bracket fitted.' } },
    );
    fireEvent.click(
      screen.getByRole('button', { name: /confirm reinspection request/i }),
    );
    await waitFor(() =>
      expect(
        screen.getByText('Attach at least one progress photo.'),
      ).toBeTruthy(),
    );
    expect(
      (
        screen.getByLabelText(
          /Correction summary for Structural framing/i,
        ) as HTMLTextAreaElement
      ).value,
    ).toBe('Bracket fitted.');
    selectFile(
      'Correction photos for Structural framing',
      'corrected.jpg',
      'image/jpeg',
    );
    fireEvent.click(
      screen.getByRole('button', { name: /confirm reinspection request/i }),
    );
    await waitFor(() =>
      expect(
        screen.getByText(/Correction evidence submitted for reinspection/i),
      ).toBeTruthy(),
    );
    expect(screen.getByText(/Reinspection requested/)).toBeTruthy();
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Reports & history for Structural framing',
      }),
    );
    const inspectionHistory = screen.getByRole('region', {
      name: 'Reports & history for Structural framing',
    });
    expect(within(inspectionHistory).getByText('Bracket fitted.')).toBeTruthy();
    expect(
      within(inspectionHistory).getByText(/Second-floor framing is complete/),
    ).toBeTruthy();
    expect(
      within(inspectionHistory).getByText('inspection-stair-landing.jpg'),
    ).toBeTruthy();
    expect(within(inspectionHistory).getByText('corrected.jpg')).toBeTruthy();
    expect(
      screen.getByText(/Only the inspector can record a pass/i),
    ).toBeTruthy();
  });

  it('CTR-FE-11: displays closure records and submits private, validated feedback', async () => {
    renderApp();
    await enterDemo();
    await openSection('Closure', /^Closure$/i);
    fireEvent.click(
      screen.getByRole('button', {
        name: 'View closure for Lilac bungalow extension',
      }),
    );
    expect(screen.getByText(/Passed · 19 August 2026/i)).toBeTruthy();
    expect(
      screen.getByText(/North wall paint touch-up completed/i),
    ).toBeTruthy();
    fireEvent.change(screen.getByRole('textbox', { name: 'Feedback' }), {
      target: { value: 'Clear handover and careful finish.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /submit feedback/i }));
    await waitFor(() =>
      expect(
        screen.getAllByText(/Private feedback submitted/i).length,
      ).toBeGreaterThan(0),
    );
    expect(screen.getByText(/not a public rating or ranking/i)).toBeTruthy();
  });

  it('CTR-FE-06: confirms a decline separately and records a read-only Declined response', async () => {
    renderApp();
    await enterDemo();
    await openSection('Opportunities', /^My opportunities$/i);
    fireEvent.click(
      opportunityCard('Two-storey home renovation').getByRole('button', {
        name: 'Details',
      }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Prepare quote' }));
    fireEvent.click(
      await screen.findByRole('button', { name: /decline opportunity/i }),
    );
    expect(
      screen.getByRole('group', { name: /confirm opportunity decline/i }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /confirm decline/i }));
    await waitFor(() =>
      expect(screen.getByText(/This response is read-only/i)).toBeTruthy(),
    );
    expect(screen.getByText('Declined')).toBeTruthy();
    expect(screen.queryByLabelText(/quoted price/i)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Prepare quote' })).toBeNull();
    expect(screen.getByText('Upgrade kitchen and two bathrooms')).toBeTruthy();
    expect(
      screen.getByRole('link', { name: /demo scope brief/i }),
    ).toBeTruthy();
  });

  it('shows Opportunity Details as a compact overview with one page heading and no quote editor', async () => {
    renderApp();
    await enterDemo();
    await openSection('Opportunities', /^My opportunities$/i);
    fireEvent.click(
      opportunityCard('Single-storey family home build').getByRole('button', {
        name: 'Details',
      }),
    );

    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings.map((heading) => heading.textContent)).toEqual([
      'Single-storey family home build',
    ]);
    expect(
      screen.getByRole('button', { name: /back to opportunities/i }),
    ).toBeTruthy();
    expect(
      screen
        .getByRole('button', { name: /^Opportunities$/ })
        .getAttribute('aria-current'),
    ).toBe('page');
    expect(
      within(
        screen.getByRole('navigation', { name: 'Contractor workspace' }),
      ).getAllByRole('button'),
    ).toHaveLength(9);
    const facts = within(screen.getByRole('list', { name: 'Key facts' }));
    expect(facts.getByText('New build')).toBeTruthy();
    expect(
      facts.getByText('San Fernando, Pampanga · Central Luzon'),
    ).toBeTruthy();
    expect(facts.getByText(/Target start: 1 March 2027/)).toBeTruthy();
    expect(facts.getByText('Budget range')).toBeTruthy();
    expect(facts.getByText('₱3,200,000–₱3,800,000')).toBeTruthy();
    expect(
      screen.getByText('Budget guidance', { selector: 'span' }),
    ).toBeTruthy();
    expect(screen.queryByText(/estimated (project )?cost/i)).toBeNull();
    expect(screen.getByText('Shortlisted')).toBeTruthy();
    expect(screen.getByText('Ready to quote')).toBeTruthy();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Proposal' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Scope' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Documents' }),
    ).toBeTruthy();
    expect(screen.queryByLabelText(/quoted price/i)).toBeNull();
    expect(
      screen.queryByRole('heading', { name: /my opportunities/i }),
    ).toBeNull();
  });

  it('keeps the quote editor and an inline error available after a failed submission without moving focus', async () => {
    renderApp();
    await enterDemo();
    await openSection('Opportunities', /^My opportunities$/i);
    fireEvent.click(
      opportunityCard('Two-storey home renovation').getByRole('button', {
        name: 'Quote',
      }),
    );
    fireEvent.change(await screen.findByLabelText(/quoted price/i), {
      target: { value: '1950000' },
    });
    fireEvent.change(screen.getByLabelText(/Inclusions/i), {
      target: { value: 'Kitchen' },
    });
    fireEvent.change(screen.getByLabelText(/Exclusions/i), {
      target: { value: 'Permits' },
    });
    fireEvent.change(screen.getByLabelText(/Proposed start date/i), {
      target: { value: '2027-07-15' },
    });
    fireEvent.change(screen.getByLabelText(/Proposed end date/i), {
      target: { value: '2027-02-15' },
    });
    const exclusions = screen.getByLabelText(/Exclusions/i);
    exclusions.focus();
    fireEvent.click(
      screen.getByRole('button', { name: /review and submit quotation/i }),
    );
    fireEvent.click(screen.getByRole('button', { name: /confirm submit/i }));
    expect(
      await screen.findByText(/end date on or after the start date/i),
    ).toBeTruthy();
    expect(document.activeElement).toBe(exclusions);
    expect(
      (screen.getByLabelText(/quoted price/i) as HTMLInputElement).value,
    ).toBe('1950000');
  });

  it('CTR-FE-07/08: prevents evidence submissions until Active and keeps Paid milestones read-only', async () => {
    renderApp();
    await enterDemo();
    selectScenario('Project awaiting setup');
    await waitFor(() =>
      expect(
        screen.getByText(/Demo fixture selected: Project awaiting setup/i),
      ).toBeTruthy(),
    );
    await openSection('Projects', /^My projects$/i);
    fireEvent.click(
      projectCard('Sampaguita family home').getByRole('button', {
        name: /^Manage milestones$/i,
      }),
    );
    expect(screen.getByText(/only Active assigned projects/i)).toBeTruthy();
    expect(
      (
        screen.getByRole('button', {
          name: /project not active/i,
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
    expect(
      screen.queryByRole('button', { name: /submit completion request/i }),
    ).toBeNull();
    selectScenario('Paid milestone');
    await waitFor(() =>
      expect(
        screen.getByText(/Demo fixture selected: Paid milestone/i),
      ).toBeTruthy(),
    );
    fireEvent.click(
      projectCard('Sampaguita family home').getByRole('button', {
        name: /^Manage milestones$/i,
      }),
    );
    fireEvent.click(
      within(screen.getByRole('row', { name: /Structural framing/ })).getByRole(
        'button',
        { name: /view details/i },
      ),
    );
    expect(screen.getByText(/Paid milestones are read-only/i)).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: /submit completion request/i }),
    ).toBeNull();
  });

  it('CTR-FE-08: does not carry progress evidence from one milestone into another', async () => {
    renderApp();
    await enterDemo();
    await openSection('Projects', /^My projects$/i);
    fireEvent.click(
      projectCard('Sampaguita family home').getByRole('button', {
        name: /^Manage milestones$/i,
      }),
    );
    fireEvent.click(
      within(screen.getByRole('row', { name: /Interior finishes/ })).getByRole(
        'button',
        { name: /view details/i },
      ),
    );
    fireEvent.change(screen.getByLabelText(/Progress summary/i), {
      target: { value: 'Evidence for interior finishes only.' },
    });
    selectFile('Progress photo evidence', 'interior.jpg', 'image/jpeg');

    fireEvent.click(
      screen.getByRole('button', { name: /back to project details/i }),
    );
    fireEvent.click(
      within(screen.getByRole('row', { name: /Final turnover/ })).getByRole(
        'button',
        { name: /view details/i },
      ),
    );

    expect(
      (screen.getByLabelText(/Progress summary/i) as HTMLTextAreaElement).value,
    ).toBe('');
    expect(screen.queryByText(/interior\.jpg/)).toBeNull();
  });

  it('shows a service-unavailable error with a working fixture retry and makes no network requests', async () => {
    const fetchSpy = jest.fn();
    const originalFetch = window.fetch;
    window.fetch = fetchSpy;
    try {
      renderApp();
      await enterDemo();
      selectScenario('Service unavailable');
      await waitFor(() =>
        expect(
          screen.getByText(/Demo fixture selected: Service unavailable/i),
        ).toBeTruthy(),
      );
      fireEvent.click(screen.getByRole('button', { name: /^profile$/i }));
      await waitFor(() =>
        expect(
          screen.getByRole('heading', { name: /could not load this view/i }),
        ).toBeTruthy(),
      );
      expect(screen.getByRole('button', { name: /retry/i })).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: /retry/i }));
      await waitFor(() =>
        expect(
          screen.getByRole('heading', { name: /could not load this view/i }),
        ).toBeTruthy(),
      );
      selectScenario('Standard review');
      await waitFor(() =>
        expect(
          screen.getByText(/Demo fixture selected: Standard review/i),
        ).toBeTruthy(),
      );
      await openSection('Profile', /^Profile$/i);
      expect(screen.getByLabelText(/business name/i)).toBeTruthy();
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      window.fetch = originalFetch;
    }
  });
});
