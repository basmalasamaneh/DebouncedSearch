export const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

export interface ValidationResult {
  valid: boolean;
  error: string | null;
  warning: string | null;
}

const COMMON_TYPOS: Record<string, string> = {
  'gamil.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gmial.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gnail.com': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'yahoo.co': 'yahoo.com',
  'hotmai.com': 'hotmail.com',
  'hotmial.com': 'hotmail.com',
  'hotmal.com': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'outook.com': 'outlook.com',
  'outlookk.com': 'outlook.com',
  'iclod.com': 'icloud.com',
  'icoud.com': 'icloud.com',
};

export function validateEmail(email: string): ValidationResult {
  if (!email || email.trim() === '') {
    return { valid: false, error: 'Email address is required.', warning: null };
  }

  const trimmed = email.trim();

  if (trimmed.includes(' ')) {
    return { valid: false, error: 'Email address must not contain spaces.', warning: null };
  }

  if (!trimmed.includes('@')) {
    return { valid: false, error: 'Please include an "@" symbol in your email address.', warning: null };
  }

  const atIndex = trimmed.indexOf('@');
  const localPart = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);

  if (!localPart) {
    return { valid: false, error: 'Please enter something before the "@" symbol.', warning: null };
  }

  if (!domain) {
    return { valid: false, error: 'Please enter a domain after the "@" symbol.', warning: null };
  }

  if (!domain.includes('.')) {
    return {
      valid: false,
      error: `Missing a "." in the domain — did you mean "${localPart}@${domain}.com"?`,
      warning: null,
    };
  }

  const tld = domain.split('.').pop() ?? '';
  if (tld.length < 2) {
    return { valid: false, error: 'The domain extension is too short (e.g. .com, .org).', warning: null };
  }

  if (!EMAIL_REGEX.test(trimmed)) {
    return { valid: false, error: 'Please enter a valid email address (e.g. you@example.com).', warning: null };
  }

  const domainLower = domain.toLowerCase();
  const suggestion = COMMON_TYPOS[domainLower];
  const warning = suggestion
    ? `Possible typo — did you mean ${localPart}@${suggestion}?`
    : null;

  return { valid: true, error: null, warning };
}

export function isEmailEmpty(email: string): boolean {
  return !email || email.trim() === '';
}
