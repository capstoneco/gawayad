import { mapSignupInput } from './map-signup-input';

function signupForm() {
  const form = new FormData();
  form.set('name', ' Alex Example ');
  form.set('email', 'alex@example.test');
  form.set('phone', '+1 (415) 555-0132');
  form.set('city', ' Quezon City ');
  form.set('role', 'admin');
  form.set('password', 'made-up-password');
  return form;
}

describe('mapSignupInput', () => {
  it('maps required signup fields to a contractor User and ignores supplied role data', () => {
    expect(mapSignupInput(signupForm())).toEqual({
      name: 'Alex Example',
      email: 'alex@example.test',
      phone: '+1 (415) 555-0132',
      city: 'Quezon City',
      role: 'contractor',
      password: 'made-up-password',
    });
  });

  it('requires every signup value', () => {
    const form = signupForm();
    form.delete('phone');
    expect(mapSignupInput(form)).toBeNull();
  });
});
