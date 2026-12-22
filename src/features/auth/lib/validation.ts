/** Returns an error message, or null when the value is acceptable. */
export function validateIdentifier(value: string): string | null {
  const v = value.trim();
  if (!v) return 'Enter your username or email.';
  if (v.includes('@')) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? null : 'Enter a valid email address.';
  }
  return v.length >= 3 ? null : 'Enter a valid username or email.';
}

export function validatePassword(value: string): string | null {
  if (!value) return 'Enter your password.';
  return value.length < 6 ? 'Password must be at least 6 characters.' : null;
}
