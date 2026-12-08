import { fireEvent, render, screen, within } from '@testing-library/react';
import { createInitialState } from '../../domain/constants/contractor-fixtures';
import { ProfileScreen } from './profile-screen';

function setup() {
  const workspace = createInitialState();
  const onSave = jest.fn();
  const props = { workspace, onSave, busy: false, feedback: '' };
  return { ...render(<ProfileScreen {...props} />), ...props };
}
function tab(name: string) {
  return screen.getByRole('tab', { name });
}
function save() {
  fireEvent.click(screen.getByRole('button', { name: 'Save profile' }));
}

it('CTR-FE-02: opens a concise Profile with a business summary and four accessible sections, without public-profile features', () => {
  const { workspace, container } = setup();
  expect(document.activeElement).toBe(
    screen.getByRole('heading', { level: 1, name: 'Profile' }),
  );
  expect(
    screen.getByRole('heading', {
      level: 2,
      name: workspace.profile.businessName,
    }),
  ).toBeTruthy();
  expect(screen.getAllByRole('tab')).toHaveLength(4);
  expect(tab('Contact').getAttribute('aria-selected')).toBe('true');
  expect(screen.getByRole('tabpanel', { name: 'Contact' })).toBeTruthy();
  expect(screen.getAllByRole('textbox')).toHaveLength(4);
  expect(container.querySelector('input[type="file"]')).toBeNull();
  expect(
    screen.queryByText(/public profile|rating|payout|capacity/i),
  ).toBeNull();
});

it('CTR-FE-02: supports keyboard section navigation, preserves drafts and cancels all sections together', () => {
  const { workspace } = setup();
  fireEvent.change(screen.getByLabelText(/Full name/i), {
    target: { value: 'Draft name' },
  });
  expect(screen.getByText('Unsaved changes')).toBeTruthy();
  fireEvent.keyDown(tab('Contact'), { key: 'ArrowRight' });
  expect(document.activeElement).toBe(tab('Business'));
  fireEvent.change(screen.getByLabelText(/Business name/i), {
    target: { value: 'Draft business' },
  });
  fireEvent.keyDown(tab('Business'), { key: 'End' });
  expect(document.activeElement).toBe(tab('Projects'));
  fireEvent.keyDown(tab('Projects'), { key: 'ArrowRight' });
  expect(document.activeElement).toBe(tab('Contact'));
  expect((screen.getByLabelText(/Full name/i) as HTMLInputElement).value).toBe(
    'Draft name',
  );
  fireEvent.keyDown(tab('Contact'), { key: 'ArrowLeft' });
  expect(document.activeElement).toBe(tab('Projects'));
  fireEvent.keyDown(tab('Projects'), { key: 'Home' });
  expect(document.activeElement).toBe(tab('Contact'));
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect((screen.getByLabelText(/Full name/i) as HTMLInputElement).value).toBe(
    workspace.profile.identity.name,
  );
  fireEvent.click(tab('Business'));
  expect(
    (screen.getByLabelText(/Business name/i) as HTMLInputElement).value,
  ).toBe(workspace.profile.businessName);
  expect(screen.queryByText('Unsaved changes')).toBeNull();
});

it('CTR-FE-02: opens and focuses an invalid hidden section rather than submitting incomplete data', () => {
  const { workspace, onSave, rerender, ...props } = setup();
  workspace.profile.businessName = '';
  workspace.profile.profileStatus = 'Draft';
  rerender(<ProfileScreen {...props} workspace={workspace} onSave={onSave} />);
  expect(screen.getByText('Draft')).toBeTruthy();
  save();
  expect(onSave).not.toHaveBeenCalled();
  expect(tab('Business').getAttribute('aria-selected')).toBe('true');
  const input = screen.getByLabelText(/Business name/i);
  expect(document.activeElement).toBe(input);
  expect(input.getAttribute('aria-invalid')).toBe('true');
  expect(screen.getByRole('alert').textContent).toBeTruthy();
});

it.each([
  ['Full name', '   '],
  ['Email address', 'not-an-email'],
])('CTR-FE-02: identifies invalid %s without losing input', (label, value) => {
  const { onSave } = setup();
  const input = screen.getByLabelText(new RegExp(label, 'i'));
  fireEvent.change(input, { target: { value } });
  save();
  expect(onSave).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(input);
  expect(input.getAttribute('aria-invalid')).toBe('true');
  expect((input as HTMLInputElement).value).toBe(value);
});

it('CTR-FE-02: validates service areas across sections and forwards canonical profile data', () => {
  const { onSave, workspace } = setup();
  fireEvent.click(tab('Service areas'));
  const panel = screen.getByRole('tabpanel', { name: 'Service areas' });
  for (const input of within(panel).getAllByRole('checkbox')) {
    if ((input as HTMLInputElement).checked) fireEvent.click(input);
  }
  fireEvent.click(tab('Contact'));
  save();
  expect(tab('Service areas').getAttribute('aria-selected')).toBe('true');
  expect(screen.getByRole('alert').textContent).toBe(
    'Choose at least one service area.',
  );
  expect(onSave).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('checkbox', { name: 'NCR' }));
  save();
  expect(onSave).toHaveBeenCalledWith({
    ...workspace.profile,
    serviceAreas: ['NCR'],
  });
  expect(workspace.profile.serviceAreas).not.toEqual(['NCR']);
});

it('CTR-FE-02: retains partial project examples, focuses missing data and supports removal', () => {
  const { onSave } = setup();
  fireEvent.click(tab('Projects'));
  fireEvent.click(screen.getByRole('button', { name: 'Add project example' }));
  const descriptions = screen.getAllByLabelText(/Project description/i);
  fireEvent.change(descriptions[descriptions.length - 1], {
    target: { value: 'Kitchen extension' },
  });
  save();
  expect(onSave).not.toHaveBeenCalled();
  expect(screen.getByRole('alert').textContent).toMatch(
    /Each project example needs/i,
  );
  expect(screen.getByDisplayValue('Kitchen extension')).toBeTruthy();
  const locations = screen.getAllByLabelText(/^Location/i);
  expect(document.activeElement).toBe(locations[locations.length - 1]);
  fireEvent.click(
    screen.getByRole('button', { name: 'Remove project example 2' }),
  );
  expect(screen.queryByDisplayValue('Kitchen extension')).toBeNull();
  save();
  expect(onSave).toHaveBeenCalledTimes(1);
});

it('CTR-FE-02: distinguishes saving, service errors and saved state while preserving edits', () => {
  const { rerender, workspace, ...props } = setup();
  fireEvent.click(tab('Business'));
  fireEvent.change(screen.getByLabelText(/Business name/i), {
    target: { value: 'Updated business' },
  });
  save();
  rerender(<ProfileScreen {...props} workspace={workspace} busy />);
  expect(screen.getByText('Saving')).toBeTruthy();
  expect(
    (screen.getByRole('button', { name: 'Cancel' }) as HTMLButtonElement)
      .disabled,
  ).toBe(true);
  expect((tab('Contact') as HTMLButtonElement).disabled).toBe(true);
  rerender(
    <ProfileScreen
      {...props}
      workspace={workspace}
      feedback="Error: Service unavailable."
    />,
  );
  expect(screen.getByRole('status').textContent).toBe('Service unavailable.');
  expect(
    (screen.getByLabelText(/Business name/i) as HTMLInputElement).value,
  ).toBe('Updated business');
  const updated = {
    ...workspace,
    profile: { ...workspace.profile, businessName: 'Updated business' },
  };
  rerender(
    <ProfileScreen {...props} workspace={updated} feedback="Profile saved." />,
  );
  expect(screen.getByRole('status').textContent).toBe('Profile saved.');
  expect(screen.queryByText('Unsaved changes')).toBeNull();
});

it('CTR-FE-02: allows an empty optional examples section and saves complete text/value examples', () => {
  const { workspace, onSave, rerender, ...props } = setup();
  workspace.profile.projectExamples = [];
  rerender(<ProfileScreen {...props} workspace={workspace} onSave={onSave} />);
  fireEvent.click(tab('Projects'));
  expect(screen.getByText('No project examples yet.')).toBeTruthy();
  save();
  expect(onSave).toHaveBeenLastCalledWith(workspace.profile);
  fireEvent.click(screen.getByRole('button', { name: 'Add project example' }));
  fireEvent.change(screen.getByLabelText(/Project description/i), {
    target: { value: 'Kitchen extension' },
  });
  fireEvent.change(screen.getByLabelText(/^Location/i), {
    target: { value: 'Quezon City' },
  });
  fireEvent.change(screen.getByLabelText(/Approximate value/i), {
    target: { value: '150000' },
  });
  save();
  expect(onSave).toHaveBeenLastCalledWith({
    ...workspace.profile,
    projectExamples: [
      {
        id: expect.any(String),
        description: 'Kitchen extension',
        location: 'Quezon City',
        approximateValue: 150000,
      },
    ],
  });
  expect(workspace.profile.projectExamples).toEqual([]);
});
