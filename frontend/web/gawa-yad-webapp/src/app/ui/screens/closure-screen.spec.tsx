import { fireEvent, render, screen, within } from '@testing-library/react';
import { createInitialState } from '../../domain/constants/contractor-fixtures';
import { ClosureScreen } from './closure-screen';

function setup() {
  const workspace = createInitialState();
  const onFeedback = jest.fn();
  const props = { workspace, onFeedback, busy: false, feedback: '' };
  return { ...props, ...render(<ClosureScreen {...props} />) };
}

function openClosure(title = 'Lilac bungalow extension') {
  fireEvent.click(
    screen.getByRole('button', { name: 'View closure for ' + title }),
  );
}

it('CTR-FE-11: lists only closed work and returns keyboard focus to the opened card', () => {
  setup();
  expect(document.activeElement).toBe(
    screen.getByRole('heading', { level: 1, name: 'Closure' }),
  );
  const cards = screen.getByRole('list', { name: 'Closed projects' });
  expect(within(cards).getAllByRole('listitem')).toHaveLength(1);
  expect(
    within(cards).getByRole('heading', { name: 'Lilac bungalow extension' }),
  ).toBeTruthy();
  expect(within(cards).queryByText('Sampaguita family home')).toBeNull();
  expect(screen.getByText('1 project')).toBeTruthy();
  expect(
    screen.queryByRole('button', {
      name: /add|edit|delete|publish|mark closed/i,
    }),
  ).toBeNull();
  openClosure();
  expect(document.activeElement).toBe(
    screen.getByRole('heading', { level: 2, name: 'Lilac bungalow extension' }),
  );
  expect(
    screen.getByText('Passed · 19 August 2026 · Mock inspector report'),
  ).toBeTruthy();
  expect(
    screen.getByText('North wall paint touch-up completed and recorded.'),
  ).toBeTruthy();
  expect(
    screen.getByText(
      'Keys and care notes handed over · 20 August 2026 (demo record)',
    ),
  ).toBeTruthy();
  expect(
    screen
      .getByRole('link', { name: 'View sample agreement' })
      .getAttribute('href'),
  ).toBe('/demo-signed-agreement.txt');
  fireEvent.click(screen.getByRole('button', { name: /back to closure/i }));
  expect(document.activeElement).toBe(
    screen.getByRole('button', {
      name: 'View closure for Lilac bungalow extension',
    }),
  );
});

it('CTR-FE-11: validates empty and whitespace feedback inline, retaining values and focusing the field', () => {
  const { onFeedback } = setup();
  openClosure();
  const comments = screen.getByLabelText('Feedback', { exact: true });
  fireEvent.click(screen.getByRole('button', { name: 'Submit feedback' }));
  expect(screen.getByText('Write a short comment.')).toBeTruthy();
  expect(comments.getAttribute('aria-invalid')).toBe('true');
  expect(document.activeElement).toBe(comments);
  fireEvent.change(comments, { target: { value: '   ' } });
  fireEvent.change(screen.getByLabelText('Overall experience'), {
    target: { value: '4' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Submit feedback' }));
  expect(onFeedback).not.toHaveBeenCalled();
  expect((comments as HTMLTextAreaElement).value).toBe('   ');
  fireEvent.change(comments, {
    target: { value: '  Clear handover and careful finish.  ' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Submit feedback' }));
  expect(onFeedback).toHaveBeenCalledWith('project-lilac', {
    rating: 4,
    comments: 'Clear handover and careful finish.',
  });
  expect(screen.queryByText('Write a short comment.')).toBeNull();
});

it('CTR-FE-11: keeps submitted feedback private and removes the form after confirmation', () => {
  const { workspace, onFeedback, rerender } = setup();
  openClosure();
  workspace.projects[1].feedback = {
    rating: 4,
    comments: 'Private handover comments.',
    date: '2026-12-08',
  };
  rerender(
    <ClosureScreen
      workspace={workspace}
      onFeedback={onFeedback}
      busy={false}
      feedback="Private feedback submitted. It is not a public rating."
    />,
  );
  expect(
    screen.getByText(/Private feedback submitted on 2026-12-08/),
  ).toBeTruthy();
  expect(screen.getByText(/not a public rating or ranking/i)).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Submit feedback' })).toBeNull();
  expect(screen.queryByText('Private handover comments.')).toBeNull();
});

it('CTR-FE-11: isolates different project details and respects disabled feedback', () => {
  const { workspace, onFeedback, rerender } = setup();
  workspace.projects.push({
    ...workspace.projects[1],
    id: 'closed-second',
    title: 'Second closed project',
    feedbackEnabled: false,
    finalInspection: 'Second inspection record',
  });
  rerender(
    <ClosureScreen
      workspace={workspace}
      onFeedback={onFeedback}
      busy={false}
      feedback=""
    />,
  );
  openClosure();
  fireEvent.change(screen.getByLabelText('Feedback', { exact: true }), {
    target: { value: 'First project draft.' },
  });
  fireEvent.click(screen.getByRole('button', { name: /back to closure/i }));
  openClosure('Second closed project');
  expect(screen.getByText('Second inspection record')).toBeTruthy();
  expect(screen.queryByText(/Passed · 19 August/)).toBeNull();
  expect(
    screen.getByText('Feedback is not enabled for this project.'),
  ).toBeTruthy();
  expect(screen.queryByRole('textbox')).toBeNull();
  expect(onFeedback).not.toHaveBeenCalled();
});

it('CTR-FE-11: shows errors without losing the feedback draft and prevents resubmission while busy', () => {
  const { workspace, onFeedback, rerender } = setup();
  openClosure();
  fireEvent.change(screen.getByLabelText('Feedback', { exact: true }), {
    target: { value: 'Keep my feedback draft.' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Submit feedback' }));
  rerender(
    <ClosureScreen
      workspace={workspace}
      onFeedback={onFeedback}
      busy={false}
      feedback="Error: Demo service unavailable."
    />,
  );
  expect(screen.getByRole('status').textContent).toContain(
    'Demo service unavailable.',
  );
  expect(
    (screen.getByLabelText('Feedback', { exact: true }) as HTMLTextAreaElement)
      .value,
  ).toBe('Keep my feedback draft.');
  rerender(
    <ClosureScreen
      workspace={workspace}
      onFeedback={onFeedback}
      busy={true}
      feedback=""
    />,
  );
  expect(
    (
      screen.getByRole('button', {
        name: 'Submit feedback',
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(true);
  expect(
    (screen.getByLabelText('Feedback', { exact: true }) as HTMLTextAreaElement)
      .disabled,
  ).toBe(true);
});

it.each(['no projects', 'no closed projects'])(
  'CTR-FE-11: provides a clear Closure empty state for %s',
  (scenario) => {
    const workspace = createInitialState();
    workspace.projects =
      scenario === 'no projects'
        ? []
        : workspace.projects.filter(({ status }) => status !== 'Closed');
    render(
      <ClosureScreen
        workspace={workspace}
        onFeedback={jest.fn()}
        busy={false}
        feedback=""
      />,
    );
    expect(
      screen.getByRole('heading', { level: 1, name: 'Closure' }),
    ).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain(
      'No closed projects',
    );
    expect(screen.queryByRole('list', { name: 'Closed projects' })).toBeNull();
    expect(screen.queryByRole('button', { name: /view closure/i })).toBeNull();
  },
);
