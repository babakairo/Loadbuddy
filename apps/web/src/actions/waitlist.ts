'use server';

import { WaitlistSchema, normalizeZwPhone, type WaitlistInput } from '@/types/registration';

export interface WaitlistResult {
  success: boolean;
  message: string;
  error?: string;
}

/**
 * Waitlist submission (pre-launch).
 *
 * For now this validates + logs the lead server-side. Swapping in real
 * persistence is a one-function change — pick one:
 *   1. Prisma insert into a `Waitlist` table, or
 *   2. CRM API call (Airtable / Mailchimp / Brevo), or
 *   3. POST to the NestJS API once the endpoint exists:
 *
 *      POST /api/v1/waitlist        (public, rate-limited)
 *      body: {
 *        firstName: string;
 *        lastName: string;
 *        whatsapp: string;          // normalised +263…
 *        city: string;
 *        role: 'SHIPPER' | 'TRANSPORTER';
 *        businessType: string;
 *        vehicleCount?: string;     // transporter only
 *        primaryRoute?: string;     // transporter only
 *      }
 *      response: { success: boolean; message: string }
 */
export async function submitWaitlist(input: WaitlistInput): Promise<WaitlistResult> {
  const parsed = WaitlistSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: 'Please check your details and try again.',
      error: parsed.error.issues[0]?.message,
    };
  }

  const lead = { ...parsed.data, whatsapp: normalizeZwPhone(parsed.data.whatsapp) };

  // TODO: replace with real DB insert (Prisma) or CRM/API call — see header.
  // eslint-disable-next-line no-console
  console.log('[waitlist] new signup', lead);

  return { success: true, message: 'Added to waitlist' };
}
