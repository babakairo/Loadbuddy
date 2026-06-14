import { z } from 'zod';

// ─────────────────────────────────────────────────────────────
// Option sets (also consumed by the UI dropdowns)
// ─────────────────────────────────────────────────────────────

export const CITIES = [
  'Harare',
  'Bulawayo',
  'Mutare',
  'Gweru',
  'Kwekwe',
  'Masvingo',
  'Chinhoyi',
  'Other',
] as const;

const CITY_WITH_EMPTY = [
  '',
  'Harare',
  'Bulawayo',
  'Mutare',
  'Gweru',
  'Kwekwe',
  'Masvingo',
  'Chinhoyi',
  'Other',
] as const;

export const SHIPPER_BUSINESS_TYPES = [
  'Retailer / trader',
  'Manufacturer',
  'Agri-business / farmer',
  'Freight forwarder',
  'Other',
] as const;

export const TRANSPORTER_BUSINESS_TYPES = [
  'Owner-driver (1 truck)',
  'Small fleet (2–10)',
  'Large fleet (10+)',
  'Freight forwarder',
] as const;

export const VEHICLE_COUNTS = ['1', '2–5', '6–20', '21+'] as const;

export const PRIMARY_ROUTES = [
  'Harare ↔ Bulawayo',
  'Harare ↔ Mutare',
  'Harare ↔ Beit Bridge',
  'Bulawayo ↔ Beit Bridge',
  'Multiple / nationwide',
] as const;

// ─────────────────────────────────────────────────────────────
// Zimbabwe WhatsApp number helpers
// Accepts +263 7X XXX XXXX or 07X XXX XXXX (spaces/dashes allowed),
// normalises to +2637XXXXXXXX.
// ─────────────────────────────────────────────────────────────

function localPart(input: string): string {
  let digits = input.replace(/\D/g, '');
  if (digits.startsWith('263')) digits = digits.slice(3);
  if (digits.startsWith('0')) digits = digits.slice(1);
  return digits;
}

export function isValidZwMobile(input: string): boolean {
  // ZW mobile = 7 followed by 8 digits (e.g. 771234567)
  return /^7\d{8}$/.test(localPart(input));
}

export function normalizeZwPhone(input: string): string {
  return `+263${localPart(input)}`;
}

export function formatZwDisplay(input: string): string {
  const local = localPart(input); // 7XXXXXXXX
  if (local.length !== 9) return normalizeZwPhone(input);
  return `+263 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}`;
}

// ─────────────────────────────────────────────────────────────
// Shared field schemas
// ─────────────────────────────────────────────────────────────

const firstName = z.string().trim().min(2, 'First name is required');
const lastName = z.string().trim().min(2, 'Last name is required');
const whatsapp = z
  .string()
  .trim()
  .min(1, 'WhatsApp number is required')
  .refine(isValidZwMobile, 'Enter a valid Zimbabwe number, e.g. 077 123 4567');
const city = z.enum(CITIES, { errorMap: () => ({ message: 'Select your city' }) });
const email = z.string().trim().email('Enter a valid email');
const password = z
  .string()
  .min(8, 'At least 8 characters')
  .regex(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Include an uppercase, lowercase and a number');
const confirmPassword = z.string().min(1, 'Confirm your password');

// ─────────────────────────────────────────────────────────────
// Canonical data contracts — discriminated on `role`.
// Used by the waitlist server action and (later) the API.
// ─────────────────────────────────────────────────────────────

const waitlistShipper = z.object({
  role: z.literal('SHIPPER'),
  firstName,
  lastName,
  whatsapp,
  city,
  businessType: z.enum(SHIPPER_BUSINESS_TYPES, {
    errorMap: () => ({ message: 'Select your business type' }),
  }),
});

const waitlistTransporter = z.object({
  role: z.literal('TRANSPORTER'),
  firstName,
  lastName,
  whatsapp,
  city,
  businessType: z.enum(TRANSPORTER_BUSINESS_TYPES, {
    errorMap: () => ({ message: 'Select your fleet type' }),
  }),
  vehicleCount: z.enum(VEHICLE_COUNTS, {
    errorMap: () => ({ message: 'Select number of vehicles' }),
  }),
  primaryRoute: z.enum(PRIMARY_ROUTES, {
    errorMap: () => ({ message: 'Select your primary route' }),
  }),
});

export const WaitlistSchema = z.discriminatedUnion('role', [waitlistShipper, waitlistTransporter]);
export type WaitlistInput = z.infer<typeof WaitlistSchema>;

const registrationShipper = waitlistShipper.extend({ email, password, confirmPassword });
const registrationTransporter = waitlistTransporter.extend({ email, password, confirmPassword });

export const RegistrationSchema = z
  .discriminatedUnion('role', [registrationShipper, registrationTransporter])
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Passwords do not match',
        path: ['confirmPassword'],
      });
    }
  });
export type RegistrationInput = z.infer<typeof RegistrationSchema>;

// ─────────────────────────────────────────────────────────────
// Flat form schema for react-hook-form.
// A single field shape (role/city start empty) keeps RHF typing clean;
// `buildFormSchema(mode)` applies the role/mode-specific rules.
// ─────────────────────────────────────────────────────────────

const flatBase = z.object({
  role: z.enum(['', 'SHIPPER', 'TRANSPORTER'] as const),
  firstName: z.string(),
  lastName: z.string(),
  whatsapp: z.string(),
  city: z.enum(CITY_WITH_EMPTY),
  businessType: z.string(),
  vehicleCount: z.string(),
  primaryRoute: z.string(),
  email: z.string(),
  password: z.string(),
  confirmPassword: z.string(),
});

export type RegistrationFormValues = z.infer<typeof flatBase>;
export type FormMode = 'waitlist' | 'live';

const includes = (list: readonly string[], value: string): boolean => list.includes(value);

export function buildFormSchema(mode: FormMode) {
  return flatBase.superRefine((d, ctx) => {
    const custom = z.ZodIssueCode.custom;

    if (d.role !== 'SHIPPER' && d.role !== 'TRANSPORTER') {
      ctx.addIssue({ code: custom, path: ['role'], message: 'Please choose shipper or transporter' });
      return; // can't validate role-specific fields without a role
    }

    if (d.firstName.trim().length < 2)
      ctx.addIssue({ code: custom, path: ['firstName'], message: 'First name is required' });
    if (d.lastName.trim().length < 2)
      ctx.addIssue({ code: custom, path: ['lastName'], message: 'Last name is required' });
    if (!isValidZwMobile(d.whatsapp))
      ctx.addIssue({ code: custom, path: ['whatsapp'], message: 'Enter a valid Zimbabwe number, e.g. 077 123 4567' });
    if (d.city === '')
      ctx.addIssue({ code: custom, path: ['city'], message: 'Select your city' });

    const allowedBusiness = d.role === 'SHIPPER' ? SHIPPER_BUSINESS_TYPES : TRANSPORTER_BUSINESS_TYPES;
    if (!includes(allowedBusiness, d.businessType))
      ctx.addIssue({ code: custom, path: ['businessType'], message: 'Select an option' });

    if (d.role === 'TRANSPORTER') {
      if (!includes(VEHICLE_COUNTS, d.vehicleCount))
        ctx.addIssue({ code: custom, path: ['vehicleCount'], message: 'Select number of vehicles' });
      if (!includes(PRIMARY_ROUTES, d.primaryRoute))
        ctx.addIssue({ code: custom, path: ['primaryRoute'], message: 'Select your primary route' });
    }

    if (mode === 'live') {
      if (!z.string().email().safeParse(d.email).success)
        ctx.addIssue({ code: custom, path: ['email'], message: 'Enter a valid email' });
      if (d.password.length < 8 || !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(d.password))
        ctx.addIssue({ code: custom, path: ['password'], message: 'Min 8 chars incl. upper, lower and a number' });
      if (d.confirmPassword !== d.password)
        ctx.addIssue({ code: custom, path: ['confirmPassword'], message: 'Passwords do not match' });
    }
  });
}
