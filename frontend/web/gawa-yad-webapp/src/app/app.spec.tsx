import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import App from './app';

const EMAIL = 'contractor@example.test';
const PASSWORD = 'demo-only-password-123';

function renderApp(path = '/') {
  window.history.replaceState({}, '', path);
  return render(
    <BrowserRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <App />
    </BrowserRouter>,
  );
}

function fillSignup({
  email = EMAIL,
  phone = '09175550132',
  password = PASSWORD,
}: {
  email?: string;
  phone?: string;
  password?: string;
} = {}) {
  fireEvent.change(screen.getByLabelText(/full name/i), {
    target: { value: 'Demo Person' },
  });
  fireEvent.change(screen.getByLabelText('Email address'), {
    target: { value: email },
  });
  fireEvent.change(screen.getByLabelText('Phone number'), {
    target: { value: phone },
  });
  fireEvent.change(screen.getByLabelText('City'), {
    target: { value: 'Quezon City' },
  });
  fireEvent.change(screen.getByLabelText(/^password$/i), {
    target: { value: password },
  });
}

function submitForm() {
  fireEvent.submit(screen.getByRole('form', { name: /account details/i }));
}

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  window.history.replaceState({}, '', '/');
});

describe('Contractor account entry', () => {
  it('opens sign-in immediately in a clean browser without admin or homeowner entry', () => {
    renderApp();

    expect(
      screen.getByRole('heading', { level: 2, name: /^log in$/i }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Try contractor demo' }),
    ).toBeTruthy();
    expect(screen.queryByText(/administrator/i)).toBeNull();
    expect(screen.queryByText(/homeowner/i)).toBeNull();
    expect(screen.queryByLabelText(/scenario/i)).toBeNull();
    expect(window.localStorage.length).toBe(0);
  });

  it('shows accessible contractor signup fields and toggles password visibility', () => {
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: /^sign up$/i }));

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: /contractor registration/i,
      }),
    ).toBeTruthy();
    expect(screen.queryByRole('radio')).toBeNull();
    expect(screen.queryByText(/homeowner/i)).toBeNull();
    expect(screen.getByLabelText('Email address').getAttribute('type')).toBe(
      'email',
    );
    expect(screen.getByLabelText('Phone number').getAttribute('type')).toBe(
      'tel',
    );
    expect(screen.getByLabelText('City').getAttribute('autoComplete')).toBe(
      'address-level2',
    );
    expect(screen.getByLabelText(/^password$/i).getAttribute('minLength')).toBe(
      '8',
    );
    fireEvent.click(screen.getByRole('button', { name: /show password/i }));
    expect(screen.getByLabelText(/^password$/i).getAttribute('type')).toBe(
      'text',
    );
  });

  it('validates required fields, invalid email, phone and short passwords without clearing input', () => {
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: /^sign up$/i }));
    submitForm();
    expect(screen.getByRole('status').textContent).toMatch(/required fields/i);

    fillSignup({ email: 'not-an-email' });
    submitForm();
    expect(screen.getByRole('status').textContent).toMatch(/required fields/i);
    expect(
      (screen.getByLabelText(/full name/i) as HTMLInputElement).value,
    ).toBe('Demo Person');

    fillSignup({ phone: 'call me', password: 'short' });
    submitForm();
    expect(screen.getByRole('status').textContent).toMatch(/8 characters/i);
    expect(
      (screen.getByLabelText('Phone number') as HTMLInputElement).value,
    ).toBe('call me');

    fillSignup({ phone: 'call me' });
    submitForm();
    expect(screen.getByRole('status').textContent).toMatch(
      /valid phone number/i,
    );
  });

  it('creates a contractor-only Draft profile and never stores or sends its password', async () => {
    const fetchSpy = jest.fn();
    const fetchDescriptor = Object.getOwnPropertyDescriptor(window, 'fetch');
    Object.defineProperty(window, 'fetch', {
      configurable: true,
      value: fetchSpy,
    });
    try {
      renderApp();
      fireEvent.click(screen.getByRole('button', { name: /^sign up$/i }));
      fillSignup();
      submitForm();

      await waitFor(() =>
        expect(
          screen.getByRole('heading', {
            level: 1,
            name: /contractor dashboard/i,
          }),
        ).toBeTruthy(),
      );
      expect(
        within(
          screen.getByRole('region', { name: 'Profile and screening status' }),
        ).getAllByText('Draft').length,
      ).toBeGreaterThan(0);
      expect(screen.getByText(/demo data only/i)).toBeTruthy();
      fireEvent.click(
        screen.getByRole('button', { name: 'Complete your profile' }),
      );
      await waitFor(() =>
        expect(
          screen.getByRole('heading', { level: 1, name: /^Profile$/i }),
        ).toBeTruthy(),
      );
      const profileValue = (label: string) =>
        (screen.getByLabelText(new RegExp(`^${label}`)) as HTMLInputElement)
          .value;
      expect(profileValue('Full name')).toBe('Demo Person');
      expect(profileValue('Email address')).toBe(EMAIL);
      expect(profileValue('Phone number')).toBe('09175550132');
      expect(profileValue('City')).toBe('Quezon City');
      expect(document.body.textContent).not.toContain(PASSWORD);
      expect(window.localStorage.length).toBe(0);
      expect(window.sessionStorage.length).toBe(0);
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      if (fetchDescriptor) {
        Object.defineProperty(window, 'fetch', fetchDescriptor);
      } else {
        Reflect.deleteProperty(window, 'fetch');
      }
    }
  });

  it('retains all entered signup fields after a duplicate email error', async () => {
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: /^sign up$/i }));
    fillSignup({ email: 'registered.contractor@example.invalid' });
    submitForm();

    await waitFor(() =>
      expect(screen.getByRole('status').textContent).toMatch(
        /already registered/i,
      ),
    );
    expect(
      (screen.getByLabelText(/full name/i) as HTMLInputElement).value,
    ).toBe('Demo Person');
    expect(
      (screen.getByLabelText('Email address') as HTMLInputElement).value,
    ).toBe('registered.contractor@example.invalid');
    expect(
      (screen.getByLabelText('Phone number') as HTMLInputElement).value,
    ).toBe('09175550132');
    expect(
      (screen.getByLabelText(/^password$/i) as HTMLInputElement).value,
    ).toBe(PASSWORD);
  });

  it('keeps sign-in mock-only and exposes fixture scenarios only with preview=1', async () => {
    const normalApp = renderApp();
    fireEvent.change(screen.getByLabelText(/^email$/i), {
      target: { value: EMAIL },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: PASSWORD },
    });
    submitForm();
    await waitFor(() =>
      expect(screen.getByRole('status').textContent).toMatch(
        /sign-in unavailable.*no authentication service/i,
      ),
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Try contractor demo' }),
    );
    await waitFor(() =>
      expect(
        screen.getByRole('heading', {
          level: 1,
          name: /contractor dashboard/i,
        }),
      ).toBeTruthy(),
    );
    expect(screen.queryByLabelText(/mock external-state scenario/i)).toBeNull();

    normalApp.unmount();
    renderApp('/?preview=1');
    fireEvent.click(
      screen.getByRole('button', { name: 'Try contractor demo' }),
    );
    await waitFor(() =>
      expect(
        screen.getByLabelText(/mock external-state scenario/i),
      ).toBeTruthy(),
    );
    expect(screen.getAllByRole('note')[0].textContent).toMatch(
      /not contractor approval or payment actions/i,
    );
  });

  it('shows the shared logo and Contractor-focused landing copy', () => {
    renderApp();
    const banner = screen.getByRole('banner');
    expect(
      within(banner).getByRole('img', { name: /gawayad logo/i }),
    ).toBeTruthy();
    expect(
      screen.getByText(/tools for your contractor business/i),
    ).toBeTruthy();
    expect(screen.getByText(/shortlisted work/i)).toBeTruthy();
  });
});
