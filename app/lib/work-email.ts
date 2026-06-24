/**
 * Work-email gate. Doublle only admits official work / company email
 * addresses — personal mailbox providers (gmail, yahoo, outlook, …) and
 * known disposable domains are rejected at signup so each workspace maps to
 * a real organisation.
 *
 * Vendored from the Doublle monorepo `@doublle/lib` so this dashboard repo
 * is self-contained.
 */

// Personal / free consumer mailbox providers. Lowercase, full domains.
const PERSONAL_EMAIL_DOMAINS = new Set([
  'gmail.com', 'googlemail.com',
  'yahoo.com', 'yahoo.co.in', 'yahoo.co.uk', 'yahoo.in', 'ymail.com', 'rocketmail.com',
  'outlook.com', 'outlook.in', 'hotmail.com', 'hotmail.co.uk', 'live.com', 'msn.com',
  'icloud.com', 'me.com', 'mac.com',
  'proton.me', 'protonmail.com', 'pm.me',
  'aol.com', 'gmx.com', 'gmx.de', 'mail.com', 'zoho.com', 'zohomail.com',
  'yandex.com', 'yandex.ru', 'fastmail.com', 'hey.com', 'tutanota.com',
  'rediffmail.com', 'rediff.com',
]);

// Known disposable / throwaway providers.
const DISPOSABLE_EMAIL_DOMAINS = new Set([
  'mailinator.com', 'guerrillamail.com', 'guerrillamail.info', '10minutemail.com',
  'tempmail.com', 'temp-mail.org', 'trashmail.com', 'yopmail.com', 'getnada.com',
  'dispostable.com', 'sharklasers.com', 'throwawaymail.com', 'maildrop.cc', 'mailnesia.com',
]);

export const WORK_EMAIL_ERROR = 'Please enter your official work email.';

/** Extract the lowercased domain part of an email, or null if malformed. */
function emailDomain(email: string): string | null {
  const at = email.lastIndexOf('@');
  if (at < 1 || at === email.length - 1) return null;
  return email.slice(at + 1).trim().toLowerCase();
}

/** True when the email belongs to a personal or disposable mailbox provider. */
export function isPersonalEmail(email: string): boolean {
  const domain = emailDomain(email);
  if (!domain) return false;
  return PERSONAL_EMAIL_DOMAINS.has(domain) || DISPOSABLE_EMAIL_DOMAINS.has(domain);
}

/** True when the email is a usable official work address. */
export function isWorkEmail(email: string): boolean {
  return emailDomain(email) !== null && !isPersonalEmail(email);
}

/** Throw with the standard message when the email is not a work address. */
export function assertWorkEmail(email: string): void {
  if (!isWorkEmail(email)) throw new Error(WORK_EMAIL_ERROR);
}
