'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import {
  Truck,
  Package,
  Lock,
  Shield,
  CheckCircle,
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
  Info,
  Phone,
  Users,
} from 'lucide-react';

import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';
import { submitWaitlist } from '@/actions/waitlist';
import {
  buildFormSchema,
  formatZwDisplay,
  normalizeZwPhone,
  CITIES,
  SHIPPER_BUSINESS_TYPES,
  TRANSPORTER_BUSINESS_TYPES,
  VEHICLE_COUNTS,
  PRIMARY_ROUTES,
  type FormMode,
  type RegistrationFormValues,
  type WaitlistInput,
} from '@/types/registration';

interface RegistrationFormProps {
  mode: FormMode;
}

interface SuccessData {
  firstName: string;
  whatsapp: string;
  city: string;
}

const SHARE_TEXT =
  "I just joined the LoadBuddy waitlist — Zimbabwe's freight exchange. Join here: https://loadbuddy.co.zw";

function apiErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = (err.response?.data ?? {}) as { message?: string | string[] };
    if (Array.isArray(data.message)) return data.message.join(', ');
    if (typeof data.message === 'string') return data.message;
  }
  return 'Something went wrong. Please try again.';
}

function passwordStrength(pw: string): { score: number; label: string; barClass: string } {
  if (!pw) return { score: 0, label: '', barClass: '' };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { score: 1, label: 'Weak', barClass: 'w-1/3 bg-red-500' };
  if (score === 2) return { score: 2, label: 'Fair', barClass: 'w-2/3 bg-amber-500' };
  return { score: 3, label: 'Strong', barClass: 'w-full bg-green-500' };
}

export function RegistrationForm({ mode }: RegistrationFormProps) {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SuccessData | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFormValues>({
    resolver: zodResolver(buildFormSchema(mode)),
    defaultValues: {
      role: '',
      firstName: '',
      lastName: '',
      whatsapp: '',
      city: '',
      businessType: '',
      vehicleCount: '',
      primaryRoute: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const role = watch('role');
  const isTransporter = role === 'TRANSPORTER';
  const isShipper = role === 'SHIPPER';
  const passwordValue = watch('password');
  const strength = useMemo(() => passwordStrength(passwordValue), [passwordValue]);

  const businessOptions = isTransporter
    ? TRANSPORTER_BUSINESS_TYPES
    : isShipper
      ? SHIPPER_BUSINESS_TYPES
      : [];

  const selectRole = (value: 'SHIPPER' | 'TRANSPORTER') => {
    setValue('role', value, { shouldValidate: false });
    // Reset role-dependent fields so stale values can't leak across roles.
    setValue('businessType', '');
    setValue('vehicleCount', '');
    setValue('primaryRoute', '');
    clearErrors(['role', 'businessType', 'vehicleCount', 'primaryRoute']);
    setSubmitError(null);
  };

  const onSubmit = async (values: RegistrationFormValues) => {
    setSubmitError(null);
    if (values.role !== 'SHIPPER' && values.role !== 'TRANSPORTER') return; // narrowed by zod
    const whatsapp = normalizeZwPhone(values.whatsapp);

    if (mode === 'waitlist') {
      const payload: WaitlistInput =
        values.role === 'TRANSPORTER'
          ? {
              role: 'TRANSPORTER',
              firstName: values.firstName.trim(),
              lastName: values.lastName.trim(),
              whatsapp,
              city: values.city as Exclude<RegistrationFormValues['city'], ''>,
              businessType: values.businessType as (typeof TRANSPORTER_BUSINESS_TYPES)[number],
              vehicleCount: values.vehicleCount as (typeof VEHICLE_COUNTS)[number],
              primaryRoute: values.primaryRoute as (typeof PRIMARY_ROUTES)[number],
            }
          : {
              role: 'SHIPPER',
              firstName: values.firstName.trim(),
              lastName: values.lastName.trim(),
              whatsapp,
              city: values.city as Exclude<RegistrationFormValues['city'], ''>,
              businessType: values.businessType as (typeof SHIPPER_BUSINESS_TYPES)[number],
            };

      const res = await submitWaitlist(payload);
      if (res.success) {
        setSuccess({ firstName: payload.firstName, whatsapp, city: payload.city });
      } else {
        setSubmitError(res.error ?? res.message);
      }
      return;
    }

    // live mode → register, then auto-login
    try {
      await authApi.register({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        whatsapp,
        city: values.city,
        businessType: values.businessType,
        vehicleCount: values.role === 'TRANSPORTER' ? values.vehicleCount : undefined,
        primaryRoute: values.role === 'TRANSPORTER' ? values.primaryRoute : undefined,
        password: values.password,
        role: values.role,
      });
      const { data } = await authApi.login({ email: values.email.trim(), password: values.password });
      const { user, accessToken, refreshToken } = data.data;
      setAuth(user, accessToken, refreshToken);
      router.push(user.role === 'TRANSPORTER' ? '/transporter' : '/shipper');
    } catch (err: unknown) {
      setSubmitError(apiErrorMessage(err));
    }
  };

  // ── Success state (waitlist) ───────────────────────────────
  if (success) {
    const waUrl = `https://wa.me/?text=${encodeURIComponent(SHARE_TEXT)}`;
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-white">
        <div className="bg-brand-700 px-5 pb-20 pt-12 text-white">
          <div className="mx-auto max-w-2xl text-center">
            <BrandMark />
          </div>
        </div>
        <div className="mx-auto -mt-12 max-w-2xl rounded-t-3xl bg-white px-5 pb-16 pt-10 shadow-card sm:px-8">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
              <CheckCircle className="h-8 w-8" />
            </span>
            <h2 className="mt-5 text-2xl font-bold text-gray-900">
              You&apos;re on the list, {success.firstName}!
            </h2>
            <p className="mt-3 max-w-md text-gray-600">
              We&apos;ll WhatsApp you on{' '}
              <span className="font-semibold text-gray-900">{formatZwDisplay(success.whatsapp)}</span> when
              LoadBuddy launches in <span className="font-semibold text-gray-900">{success.city}</span>.
            </p>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex w-full max-w-sm items-center justify-center gap-2 rounded-lg bg-green-500 px-5 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-green-600"
            >
              <Phone className="h-5 w-5" /> Share with a fellow transporter / shipper
            </a>

            <Link href="/" className="mt-4 text-sm font-medium text-brand-700 hover:text-brand-800">
              Back to home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Form state ─────────────────────────────────────────────
  const submitLabel = isTransporter
    ? 'Continue as transporter'
    : isShipper
      ? 'Continue as shipper'
      : 'Continue';

  const submitClasses = cn(
    'inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-base font-semibold text-white shadow-sm transition focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60',
    isTransporter
      ? 'bg-amber-600 hover:bg-amber-700 focus:ring-amber-500'
      : 'bg-brand-700 hover:bg-brand-800 focus:ring-brand-500',
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-white">
      {/* ── Blue header ── */}
      <div className="bg-brand-700 px-5 pb-20 pt-10 text-white">
        <div className="mx-auto max-w-2xl">
          <BrandMark />
          <h1 className="mt-7 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Join Zimbabwe&apos;s freight exchange
          </h1>
          <p className="mt-2 text-brand-100">Free to join · No credit card · Get matched in minutes</p>

          {/* trust pills */}
          <div className="mt-5 flex flex-wrap gap-2.5">
            <TrustPill icon={<Users className="h-4 w-4" />} label="200+ on waitlist" />
            <TrustPill icon={<Shield className="h-4 w-4" />} label="All members verified" />
            <TrustPill icon={<Phone className="h-4 w-4" />} label="WhatsApp alerts" />
          </div>

          {/* progress */}
          <ol className="mt-7 flex items-center gap-2 text-sm">
            <ProgressStep state="done" label="Your details" />
            <ProgressDivider />
            <ProgressStep state="active" label="Business info" />
            <ProgressDivider />
            <ProgressStep state="todo" label="Verify" />
          </ol>
        </div>
      </div>

      {/* ── White form card (flush, rounded top only) ── */}
      <div className="mx-auto -mt-12 max-w-2xl rounded-t-3xl bg-white px-5 pb-16 pt-8 shadow-card sm:px-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          {/* Role toggle */}
          <div>
            <span className="label">I am a…</span>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <RoleCard
                active={isShipper}
                accent="brand"
                icon={<Package className="h-6 w-6" />}
                title="Shipper"
                subtitle="I need to move goods"
                onClick={() => selectRole('SHIPPER')}
              />
              <RoleCard
                active={isTransporter}
                accent="amber"
                icon={<Truck className="h-6 w-6" />}
                title="Transporter"
                subtitle="I have a truck / fleet"
                onClick={() => selectRole('TRANSPORTER')}
              />
            </div>
            {errors.role && <FieldError message={errors.role.message} />}
          </div>

          {/* Names */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="firstName">First name</label>
              <input id="firstName" className="input" placeholder="Tendai" {...register('firstName')} />
              {errors.firstName && <FieldError message={errors.firstName.message} />}
            </div>
            <div>
              <label className="label" htmlFor="lastName">Last name</label>
              <input id="lastName" className="input" placeholder="Moyo" {...register('lastName')} />
              {errors.lastName && <FieldError message={errors.lastName.message} />}
            </div>
          </div>

          {/* WhatsApp */}
          <div>
            <label className="label" htmlFor="whatsapp">WhatsApp number</label>
            <input
              id="whatsapp"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              className="input"
              placeholder="+263 77 123 4567"
              {...register('whatsapp')}
            />
            {errors.whatsapp && <FieldError message={errors.whatsapp.message} />}
          </div>

          {/* City */}
          <div>
            <label className="label" htmlFor="city">City</label>
            <select id="city" className="select" {...register('city')}>
              <option value="" disabled>Select your city</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {errors.city && <FieldError message={errors.city.message} />}
          </div>

          {/* Business / fleet type */}
          <div>
            <label className="label" htmlFor="businessType">
              {isTransporter ? 'Fleet type' : 'Business type'}
            </label>
            <select
              id="businessType"
              className="select disabled:bg-gray-50"
              disabled={!role}
              {...register('businessType')}
            >
              <option value="" disabled>
                {role ? 'Select an option' : 'Choose a role first'}
              </option>
              {businessOptions.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
            {errors.businessType && <FieldError message={errors.businessType.message} />}
          </div>

          {/* Transporter-only fields — animated max-height (no layout jump) */}
          <div
            className={cn(
              'grid transition-all duration-300 ease-in-out',
              isTransporter ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
            )}
          >
            <div className="overflow-hidden">
              <div className="space-y-5 pt-1">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="vehicleCount">Number of vehicles</label>
                    <select id="vehicleCount" className="select" tabIndex={isTransporter ? 0 : -1} {...register('vehicleCount')}>
                      <option value="" disabled>Select</option>
                      {VEHICLE_COUNTS.map((v) => (
                        <option key={v} value={v}>{v}</option>
                      ))}
                    </select>
                    {errors.vehicleCount && <FieldError message={errors.vehicleCount.message} />}
                  </div>
                  <div>
                    <label className="label" htmlFor="primaryRoute">Primary route</label>
                    <select id="primaryRoute" className="select" tabIndex={isTransporter ? 0 : -1} {...register('primaryRoute')}>
                      <option value="" disabled>Select</option>
                      {PRIMARY_ROUTES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                    {errors.primaryRoute && <FieldError message={errors.primaryRoute.message} />}
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3.5">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                  <p className="text-sm text-amber-800">
                    Transporter accounts are verified before going live — we&apos;ll check your licence
                    and vehicle registration.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Live-mode-only fields */}
          {mode === 'live' && (
            <div className="space-y-5 border-t border-gray-100 pt-5">
              <div>
                <label className="label" htmlFor="email">Email address</label>
                <input id="email" type="email" autoComplete="email" className="input" placeholder="you@company.co.zw" {...register('email')} />
                {errors.email && <FieldError message={errors.email.message} />}
              </div>

              <div>
                <label className="label" htmlFor="password">Password</label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className="input pr-10"
                    placeholder="Min. 8 characters"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {passwordValue && (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                      <div className={cn('h-full rounded-full transition-all', strength.barClass)} />
                    </div>
                    <span className="w-12 text-right text-xs font-medium text-gray-500">{strength.label}</span>
                  </div>
                )}
                {errors.password && <FieldError message={errors.password.message} />}
              </div>

              <div>
                <label className="label" htmlFor="confirmPassword">Confirm password</label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    className="input pr-10"
                    placeholder="Re-enter your password"
                    {...register('confirmPassword')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.confirmPassword && <FieldError message={errors.confirmPassword.message} />}
              </div>
            </div>
          )}

          {/* Submit */}
          <div className="pt-1">
            <button type="submit" disabled={isSubmitting || !role} className={submitClasses}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" /> Submitting…
                </>
              ) : (
                <>
                  {submitLabel} <ArrowRight className="h-5 w-5" />
                </>
              )}
            </button>

            {submitError && (
              <p className="mt-3 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
                {submitError}
              </p>
            )}

            <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-gray-500">
              <Lock className="h-3.5 w-3.5 text-gray-400" />
              We&apos;ll only contact you on WhatsApp when LoadBuddy launches in your area. No spam, ever.
            </p>
          </div>

          {/* Divider + sign-in */}
          <div className="relative pt-2">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white px-3 text-xs font-medium uppercase tracking-wide text-gray-400">or</span>
            </div>
          </div>
          <p className="text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-brand-700 hover:text-brand-800">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Small presentational helpers
// ─────────────────────────────────────────────────────────────

function BrandMark() {
  return (
    <div className="inline-flex items-center gap-2.5">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
        <Truck className="h-6 w-6 text-white" />
      </span>
      <span className="text-2xl font-bold tracking-tight text-white">LoadBuddy</span>
    </div>
  );
}

function TrustPill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white">
      {icon} {label}
    </span>
  );
}

function ProgressStep({ state, label }: { state: 'done' | 'active' | 'todo'; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span
        className={cn(
          'flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold',
          state === 'done' && 'bg-white text-brand-700',
          state === 'active' && 'bg-amber-400 text-brand-900',
          state === 'todo' && 'border border-white/40 text-white/70',
        )}
      >
        {state === 'done' ? <CheckCircle className="h-4 w-4" /> : state === 'active' ? '2' : '3'}
      </span>
      <span className={cn('font-medium', state === 'todo' ? 'text-white/60' : 'text-white')}>{label}</span>
    </li>
  );
}

function ProgressDivider() {
  return <li aria-hidden="true" className="h-px w-4 flex-none bg-white/30 sm:w-8" />;
}

interface RoleCardProps {
  active: boolean;
  accent: 'brand' | 'amber';
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onClick: () => void;
}

function RoleCard({ active, accent, icon, title, subtitle, onClick }: RoleCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'flex items-center gap-3 rounded-xl border-2 p-4 text-left transition-all',
        active && accent === 'brand' && 'border-brand-600 bg-brand-50',
        active && accent === 'amber' && 'border-amber-500 bg-amber-50',
        !active && 'border-gray-200 bg-white hover:border-gray-300',
      )}
    >
      <span
        className={cn(
          'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg',
          active && accent === 'brand' && 'bg-brand-100 text-brand-700',
          active && accent === 'amber' && 'bg-amber-100 text-amber-700',
          !active && 'bg-gray-100 text-gray-500',
        )}
      >
        {icon}
      </span>
      <span>
        <span className="block text-sm font-bold text-gray-900">{title}</span>
        <span className="block text-xs text-gray-500">{subtitle}</span>
      </span>
    </button>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-red-600">{message}</p>;
}
