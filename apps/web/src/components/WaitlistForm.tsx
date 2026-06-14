'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { ArrowRight, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { joinWaitlist, type WaitlistState } from '@/app/actions';

const initialState: WaitlistState | null = null;

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary w-full py-3 text-base" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" /> Joining…
        </>
      ) : (
        <>
          Join the waitlist <ArrowRight className="h-4 w-4" />
        </>
      )}
    </button>
  );
}

/**
 * 4-field waitlist form wired to the `joinWaitlist` server action.
 * Client component only because it reads action state + pending status.
 */
export function WaitlistForm() {
  const [state, formAction] = useFormState(joinWaitlist, initialState);

  if (state?.ok) {
    return (
      <div className="card flex flex-col items-center gap-3 p-8 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600">
          <CheckCircle2 className="h-6 w-6" />
        </span>
        <h3 className="text-xl font-bold">You&apos;re on the list 🎉</h3>
        <p className="max-w-sm text-sm text-gray-600">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="card p-6 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="wl-name" className="label">
            Full name
          </label>
          <input id="wl-name" name="name" type="text" required placeholder="Tendai Moyo" className="input" />
        </div>

        <div>
          <label htmlFor="wl-phone" className="label">
            WhatsApp number
          </label>
          <input
            id="wl-phone"
            name="phone"
            type="tel"
            required
            inputMode="tel"
            placeholder="0771 234 567"
            className="input"
          />
        </div>

        <div>
          <label htmlFor="wl-role" className="label">
            I have…
          </label>
          <select id="wl-role" name="role" required defaultValue="" className="select">
            <option value="" disabled>
              Choose one
            </option>
            <option value="SHIPPER">Loads to move (shipper)</option>
            <option value="TRANSPORTER">A truck to fill (transporter)</option>
          </select>
        </div>

        <div>
          <label htmlFor="wl-city" className="label">
            Your city / base
          </label>
          <input id="wl-city" name="city" type="text" required placeholder="Harare" className="input" />
        </div>
      </div>

      {state && !state.ok && (
        <p className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
          {state.message}
        </p>
      )}

      <div className="mt-5">
        <SubmitButton />
      </div>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-gray-500">
        <ShieldCheck className="h-3.5 w-3.5 text-gray-400" />
        We&apos;ll only contact you on WhatsApp when LoadBuddy launches in your area.
      </p>
    </form>
  );
}
