'use client';

import { useMemo, useState } from 'react';
import { TrendingUp, Truck } from 'lucide-react';

// Realistic Zimbabwe backhaul rate for a ~5-tonne truck.
// Midpoint of the $0.08–$0.12/km range. Tune before launch.
const RATE_PER_KM = 0.1;
const WEEKS_PER_MONTH = 4.3;

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix: string;
  onChange: (v: number) => void;
}

function Slider({ label, value, min, max, step, suffix, onChange }: SliderProps) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label className="text-sm font-medium text-gray-700">{label}</label>
        <span className="text-sm font-bold text-amber-600">
          {value}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-full bg-amber-100 accent-amber-500"
        aria-label={label}
      />
    </div>
  );
}

/**
 * Interactive transporter earnings estimator (amber = transporter side).
 * Lets a driver answer "what could I make?" before signing up — the
 * single highest-converting element for the carrier audience.
 */
export function EarningsCalculator() {
  const [tripsPerWeek, setTripsPerWeek] = useState(3);
  const [avgKm, setAvgKm] = useState(400);
  const [emptyRate, setEmptyRate] = useState(70);

  const { monthly, yearly, perTrip } = useMemo(() => {
    const filledTripsPerMonth = tripsPerWeek * WEEKS_PER_MONTH * (emptyRate / 100);
    const revPerTrip = avgKm * RATE_PER_KM;
    const monthlyRev = filledTripsPerMonth * revPerTrip;
    return {
      monthly: monthlyRev,
      yearly: monthlyRev * 12,
      perTrip: revPerTrip,
    };
  }, [tripsPerWeek, avgKm, emptyRate]);

  return (
    <div className="grid items-center gap-8 lg:grid-cols-2">
      {/* Controls */}
      <div className="card p-7">
        <div className="flex items-center gap-2 text-amber-600">
          <Truck className="h-5 w-5" />
          <span className="text-sm font-semibold uppercase tracking-wider">For transporters</span>
        </div>
        <h3 className="mt-3 text-2xl font-bold">What could your empty trips earn?</h3>
        <p className="mt-2 text-sm text-gray-500">
          Drag the sliders to match how you drive today.
        </p>

        <div className="mt-7 space-y-6">
          <Slider
            label="Return trips per week"
            value={tripsPerWeek}
            min={1}
            max={14}
            step={1}
            suffix=" trips"
            onChange={setTripsPerWeek}
          />
          <Slider
            label="Average distance per trip"
            value={avgKm}
            min={50}
            max={900}
            step={10}
            suffix=" km"
            onChange={setAvgKm}
          />
          <Slider
            label="How often you return empty today"
            value={emptyRate}
            min={0}
            max={100}
            step={5}
            suffix="%"
            onChange={setEmptyRate}
          />
        </div>
      </div>

      {/* Result */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 p-8 text-white shadow-card-hover sm:p-10">
        <TrendingUp className="absolute -right-4 -top-4 h-32 w-32 text-white/15" />
        <div className="text-sm font-semibold uppercase tracking-wider text-amber-100">
          Estimated extra income
        </div>
        <div className="mt-3 text-5xl font-extrabold tracking-tight sm:text-6xl">
          {usd.format(monthly)}
          <span className="text-2xl font-semibold text-amber-100"> /mo</span>
        </div>
        <div className="mt-2 text-amber-100">
          About {usd.format(yearly)} a year from loads you&apos;re already driving past.
        </div>

        <div className="mt-7 space-y-2 border-t border-white/20 pt-5 text-sm">
          <div className="flex justify-between">
            <span className="text-amber-100">Revenue per filled trip</span>
            <span className="font-semibold">{usd.format(perTrip)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-amber-100">Rate assumed</span>
            <span className="font-semibold">${RATE_PER_KM.toFixed(2)}/km · 5-tonne</span>
          </div>
        </div>

        <a
          href="#waitlist"
          className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-base font-semibold text-amber-600 transition hover:bg-amber-50"
        >
          Start earning on backhauls
        </a>
        <p className="mt-3 text-center text-xs text-amber-100">
          Estimate only. Actual earnings depend on demand on your routes.
        </p>
      </div>
    </div>
  );
}
