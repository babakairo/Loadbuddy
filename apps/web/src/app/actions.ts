'use server';

export interface WaitlistState {
  ok: boolean;
  message: string;
}

const ROLES = ['SHIPPER', 'TRANSPORTER'] as const;
type WaitlistRole = (typeof ROLES)[number];

function isRole(value: string): value is WaitlistRole {
  return (ROLES as readonly string[]).includes(value);
}

/**
 * Waitlist server action (stub).
 *
 * Validates the 4 fields and, for now, just logs the lead server-side.
 * Swapping in the real persistence later is a one-function change:
 * replace the console.log with a Prisma insert or a POST to the API's
 * future `POST /waitlist` endpoint.
 */
export async function joinWaitlist(
  _prev: WaitlistState | null,
  formData: FormData,
): Promise<WaitlistState> {
  const name = String(formData.get('name') ?? '').trim();
  const phone = String(formData.get('phone') ?? '').trim();
  const role = String(formData.get('role') ?? '').trim();
  const city = String(formData.get('city') ?? '').trim();

  if (!name || !phone || !role || !city) {
    return { ok: false, message: 'Please fill in all four fields.' };
  }

  // Basic phone sanity check — Zimbabwe mobile numbers, fairly permissive.
  const digits = phone.replace(/[\s()-]/g, '');
  if (!/^(\+?263|0)\d{8,9}$/.test(digits)) {
    return { ok: false, message: 'Enter a valid Zimbabwe WhatsApp number, e.g. 0771 234 567.' };
  }

  if (!isRole(role)) {
    return { ok: false, message: 'Please choose whether you have loads or a truck.' };
  }

  // TODO: persist the lead (Prisma `Waitlist` table or POST /waitlist).
  // eslint-disable-next-line no-console
  console.log('[waitlist] new signup', { name, phone: digits, role, city });

  return {
    ok: true,
    message: `Thanks ${name.split(' ')[0]}! You're on the list — we'll WhatsApp you the moment LoadBuddy launches in ${city}.`,
  };
}
