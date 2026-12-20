/** Returns an error message, or null when the value is acceptable. */
export function validateIdentifier(value: string): string | null {
  const v = value.trim();
  if (!v) return 'Enter your mobile number or email.';
  if (v.includes('@')) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? null : 'Enter a valid email address.';
  }
  return /^\+?[\d\s-]+$/.test(v) && v.replace(/\D/g, '').length >= 10
    ? null
    : 'Enter a valid email or 10-digit mobile number.';
}

export function validatePassword(value: string): string | null {
  if (!value) return 'Enter your password.';
  return value.length < 6 ? 'Password must be at least 6 characters.' : null;
}
