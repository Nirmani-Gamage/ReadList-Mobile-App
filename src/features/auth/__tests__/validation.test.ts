import { loginSchema, registerSchema } from '../validation';

function messagesFor(result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }, field: string) {
  return (result.error?.issues ?? []).filter((issue) => issue.path[0] === field).map((issue) => issue.message);
}

const validRegistration = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@example.com',
  username: 'ada_l',
  password: 'Secret123',
  confirmPassword: 'Secret123',
};

describe('loginSchema', () => {
  it('accepts valid credentials and trims the username', () => {
    const result = loginSchema.safeParse({ username: '  emilys  ', password: 'emilyspass' });
    expect(result.success).toBe(true);
    expect(result.data?.username).toBe('emilys');
  });

  it('rejects a short username and password with clear messages', () => {
    const result = loginSchema.safeParse({ username: 'ab', password: '123' });
    expect(result.success).toBe(false);
    expect(messagesFor(result, 'username')).toEqual(['Username must be at least 3 characters']);
    expect(messagesFor(result, 'password')).toEqual(['Password must be at least 6 characters']);
  });

  it('counts a whitespace-padded username after trimming', () => {
    const result = loginSchema.safeParse({ username: '  ab  ', password: 'emilyspass' });
    expect(messagesFor(result, 'username')).toEqual(['Username must be at least 3 characters']);
  });
});

describe('registerSchema', () => {
  it('accepts valid input', () => {
    expect(registerSchema.safeParse(validRegistration).success).toBe(true);
  });

  it('flags mismatched passwords on confirmPassword', () => {
    const result = registerSchema.safeParse({ ...validRegistration, confirmPassword: 'Different123' });
    expect(result.success).toBe(false);
    expect(messagesFor(result, 'confirmPassword')).toEqual(['Passwords do not match']);
  });

  it('rejects an invalid email', () => {
    const result = registerSchema.safeParse({ ...validRegistration, email: 'not-an-email' });
    expect(messagesFor(result, 'email')).toEqual(['Enter a valid email address']);
  });

  it('rejects a weak password', () => {
    const result = registerSchema.safeParse({ ...validRegistration, password: 'short', confirmPassword: 'short' });
    expect(messagesFor(result, 'password')).toEqual([
      'Password must be at least 8 characters',
      'Password must contain at least one uppercase letter',
      'Password must contain at least one number',
    ]);
  });

  it('rejects usernames with invalid characters', () => {
    const result = registerSchema.safeParse({ ...validRegistration, username: 'ada lovelace!' });
    expect(messagesFor(result, 'username')).toEqual(['Username can only contain letters, numbers and underscores']);
  });

  it('requires first and last name', () => {
    const result = registerSchema.safeParse({ ...validRegistration, firstName: ' ', lastName: '' });
    expect(messagesFor(result, 'firstName')).toEqual(['First name is required']);
    expect(messagesFor(result, 'lastName')).toEqual(['Last name is required']);
  });
});
