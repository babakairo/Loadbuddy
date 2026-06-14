import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Truck,
  Package,
  Route,
  BellRing,
  ShieldCheck,
  BadgeCheck,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Zap,
  Star,
  Clock,
  Menu,
  Quote,
  MessageCircle,
} from 'lucide-react';
import { NavAuthButton } from '@/components/NavAuthButton';
import { EarningsCalculator } from '@/components/EarningsCalculator';
import { WaitlistForm } from '@/components/WaitlistForm';

const SITE_URL = 'https://loadbuddy.co.zw';
const TITLE = "LoadBuddy — Zimbabwe's freight exchange";
const DESCRIPTION =
  'Post a load or fill your empty return trip. LoadBuddy connects Zimbabwean shippers and transporters and matches backhaul loads in minutes by WhatsApp.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    'find loads Zimbabwe',
    'backhaul Zimbabwe',
    'freight platform Africa',
    'transport jobs Zimbabwe',
    'load board Zimbabwe',
    'empty return trips',
  ],
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: 'LoadBuddy',
    locale: 'en_ZW',
    type: 'website',
    // TODO: add /public/og-image.png (1200×630) for rich WhatsApp/X previews.
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'LoadBuddy — Zimbabwe freight exchange' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/og-image.png'],
  },
};

// TODO: replace placeholder beta figures with real data before launch.
const stats = [
  { value: '200+', label: 'on the waitlist' },
  { value: '12', label: 'routes in beta' },
  { value: '24 min', label: 'avg. time to first bid' },
  { value: '100%', label: 'verified transporters' },
];

const shipperSteps = [
  { verb: 'Post', body: 'Pickup, drop-off, tonnage and budget.', time: 'in 2 minutes' },
  { verb: 'Compare', body: 'Verified transporters bid against each other.', time: 'first bid < 30 min' },
  { verb: 'Track', body: 'Accept the best offer and follow to delivery.', time: 'real-time' },
];

const transporterSteps = [
  { verb: 'List', body: 'Tell us the empty route you’re driving back.', time: 'in 1 minute' },
  { verb: 'Get pinged', body: 'A matching load lands in your WhatsApp.', time: 'instantly' },
  { verb: 'Bid & earn', body: 'Win the load and fill the empty leg.', time: 'same day' },
];

const features = [
  { icon: Route, title: 'Two-way matching', body: 'Loads find trucks. Empty trucks find loads.' },
  { icon: BellRing, title: 'WhatsApp & SMS alerts', body: 'Matches reach drivers where they already are.' },
  { icon: Zap, title: 'Fast, fair bidding', body: 'Compare offers side by side, accept in one tap.' },
  { icon: BadgeCheck, title: 'Verified carriers', body: 'Licence, vehicle and ID checked up front.' },
  { icon: MapPin, title: 'Every major route', body: 'Harare, Bulawayo, Mutare, Vic Falls and beyond.' },
  { icon: ShieldCheck, title: 'Built for trust', body: 'Ratings, audit trail and dispute support.' },
];

// TODO: replace with real beta testimonials.
const testimonials = [
  {
    quote: 'Got 3 bids within 20 minutes on my first load. Maize moved same week.',
    name: 'Tendai M.',
    role: 'Maize trader, Mutare',
    side: 'shipper' as const,
  },
  {
    quote: 'I used to drive back from Bulawayo empty every week. Now that leg pays.',
    name: 'Tatenda R.',
    role: 'Owner-driver, Harare',
    side: 'transporter' as const,
  },
  {
    quote: 'Verification gave my customers confidence. More repeat loads for my fleet.',
    name: 'Chipo N.',
    role: 'Small fleet operator, Gweru',
    side: 'transporter' as const,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* ───────────────────────── NAV (RSC + CSS-only mobile menu) ───────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-md">
        <nav className="mx-auto max-w-7xl px-5 lg:px-8">
          {/* hidden checkbox drives the mobile menu — zero JS */}
          <input type="checkbox" id="nav-toggle" className="peer hidden" aria-hidden="true" />

          <div className="flex items-center justify-between py-3.5">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
                <Truck className="h-5 w-5" />
              </span>
              <span className="text-lg font-bold tracking-tight">
                Load<span className="text-brand-700">buddy</span>
              </span>
            </Link>

            <div className="hidden items-center gap-8 md:flex">
              <a href="#how" className="text-sm font-medium text-gray-600 transition hover:text-gray-900">How it works</a>
              <a href="#earnings" className="text-sm font-medium text-gray-600 transition hover:text-gray-900">Earnings</a>
              <a href="#proof" className="text-sm font-medium text-gray-600 transition hover:text-gray-900">Why trust us</a>
              <a href="#waitlist" className="text-sm font-medium text-gray-600 transition hover:text-gray-900">Join</a>
            </div>

            <div className="hidden md:block">
              <NavAuthButton />
            </div>

            <label htmlFor="nav-toggle" className="btn-ghost cursor-pointer md:hidden" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </label>
          </div>

          {/* mobile panel — toggled purely by the peer checkbox */}
          <div className="hidden border-t border-gray-100 py-4 peer-checked:block md:!hidden">
            <div className="flex flex-col gap-3">
              <a href="#how" className="text-sm font-medium text-gray-700">How it works</a>
              <a href="#earnings" className="text-sm font-medium text-gray-700">Earnings</a>
              <a href="#proof" className="text-sm font-medium text-gray-700">Why trust us</a>
              <a href="#waitlist" className="text-sm font-medium text-gray-700">Join</a>
              <div className="mt-2">
                <NavAuthButton fullWidth />
              </div>
            </div>
          </div>
        </nav>
      </header>

      {/* ───────────────────────── HERO ───────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-24 -top-32 h-96 w-96 rounded-full bg-brand-200/50 blur-3xl" />
          <div className="absolute -top-20 right-0 h-80 w-80 rounded-full bg-amber-200/40 blur-3xl" />
        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-14 lg:grid-cols-2 lg:gap-8 lg:px-8 lg:pt-20">
          {/* copy */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3.5 py-1.5 text-xs font-semibold text-brand-700">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-600" />
              Zimbabwe&apos;s freight exchange · launching soon
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Turn your empty return trip into a{' '}
              <span className="bg-gradient-to-r from-amber-500 to-amber-600 bg-clip-text text-transparent">
                paid load.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-gray-600">
              Driving Harare to Bulawayo and back empty? LoadBuddy matches Zimbabwean shippers and
              transporters — post a load or fill your backhaul, and get matched in minutes by WhatsApp.
            </p>

            {/* social proof ticker */}
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500">
              <span className="font-semibold text-gray-900">200+ transporters on the waitlist</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-green-500" /> Free to join</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-green-500" /> No credit card</span>
            </div>

            {/* dual CTA — blue=shipper, amber=transporter */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#waitlist" className="btn-primary px-6 py-3 text-base">
                <Package className="h-5 w-5" /> Post a load
              </a>
              <a
                href="#waitlist"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-6 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2"
              >
                <Truck className="h-5 w-5" /> Find a load
              </a>
            </div>
          </div>

          {/* live-match product mock */}
          <div className="relative">
            <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-tr from-brand-100 via-white to-amber-100 blur-xl" />
            <div className="card overflow-hidden rounded-2xl p-5 shadow-card-hover">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 animate-pulse rounded-full bg-green-500" />
                  <span className="text-sm font-semibold">Live bidding</span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                  <Clock className="h-3.5 w-3.5" /> closes 04:12
                </span>
              </div>

              <div className="mt-5 flex items-center gap-3 rounded-xl bg-gray-50 p-3.5">
                <MapPin className="h-5 w-5 shrink-0 text-brand-600" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    Harare <ArrowRight className="h-3.5 w-3.5 text-gray-400" /> Bulawayo
                  </div>
                  <div className="text-xs text-gray-500">439 km · pickup Fri · 8 tonnes</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-brand-700">$420</div>
                  <div className="text-xs text-gray-400">budget</div>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {[
                  { name: 'Fast Freight Co.', price: '$390', rating: '4.9', best: true },
                  { name: 'Road King Logistics', price: '$405', rating: '4.7', best: false },
                  { name: 'ZimHaul Transport', price: '$415', rating: '4.6', best: false },
                ].map((t) => (
                  <div
                    key={t.name}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${
                      t.best ? 'border-amber-300 bg-amber-50/60' : 'border-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                        {t.name.slice(0, 2).toUpperCase()}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5 text-sm font-medium">
                          {t.name}
                          {t.best && (
                            <span className="rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                              Best
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {t.rating}
                        </div>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-gray-900">{t.price}</span>
                  </div>
                ))}
              </div>

              <button className="btn-primary mt-4 w-full" type="button" tabIndex={-1} aria-hidden="true">
                Accept best bid — $390
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────────────── VERIFIED / TRUST BAND ───────────────────────── */}
      <section id="proof" className="border-y border-gray-100 bg-brand-700">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-5 py-8 text-center lg:flex-row lg:justify-between lg:px-8 lg:text-left">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
              <BadgeCheck className="h-6 w-6" />
            </span>
            <div>
              <div className="text-lg font-bold text-white">Every transporter is verified</div>
              <div className="text-sm text-brand-100">
                Licence, vehicle and national ID checked before their first booking.
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-brand-100">
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4" /> ID verified</span>
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4" /> Vehicle checked</span>
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4" /> Ratings &amp; reviews</span>
          </div>
        </div>
      </section>

      {/* ───────────────────────── STATS ───────────────────────── */}
      <section className="bg-gray-50/60">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-10 lg:grid-cols-4 lg:px-8">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-3xl font-extrabold tracking-tight text-brand-700 sm:text-4xl">{s.value}</div>
              <div className="mt-1 text-sm text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ───────────────────────── HOW IT WORKS + WHATSAPP MOCK ───────────────────────── */}
      <section id="how" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold uppercase tracking-wider text-brand-600">How it works</span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Two sides, one simple flow</h2>
          <p className="mt-4 text-lg text-gray-600">Loads to move or a truck to fill — you&apos;re minutes from a match.</p>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-3">
          {/* shipper flow (blue) */}
          <div className="card p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-700 text-white">
                <Package className="h-5 w-5" />
              </span>
              <h3 className="text-xl font-bold">For shippers</h3>
            </div>
            <ol className="mt-7 space-y-6">
              {shipperSteps.map((s, i) => (
                <li key={s.verb} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">
                    {i + 1}
                  </span>
                  <div>
                    <div className="font-semibold">
                      {s.verb} <span className="text-xs font-medium text-brand-600">· {s.time}</span>
                    </div>
                    <div className="mt-0.5 text-sm text-gray-500">{s.body}</div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* transporter flow (amber) */}
          <div className="card p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500 text-white">
                <Truck className="h-5 w-5" />
              </span>
              <h3 className="text-xl font-bold">For transporters</h3>
            </div>
            <ol className="mt-7 space-y-6">
              {transporterSteps.map((s, i) => (
                <li key={s.verb} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-50 text-sm font-bold text-amber-600">
                    {i + 1}
                  </span>
                  <div>
                    <div className="font-semibold">
                      {s.verb} <span className="text-xs font-medium text-amber-600">· {s.time}</span>
                    </div>
                    <div className="mt-0.5 text-sm text-gray-500">{s.body}</div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* WhatsApp notification mock — the differentiator made visible */}
          <div className="flex flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-green-50 to-white p-7">
            <div className="flex items-center gap-2 text-green-700">
              <MessageCircle className="h-5 w-5" />
              <span className="text-sm font-semibold">Matched on WhatsApp</span>
            </div>
            <div className="mt-5 w-full max-w-[15rem] rounded-[1.75rem] border-8 border-gray-900 bg-gray-900 shadow-card-hover">
              <div className="rounded-[1.25rem] bg-gray-100 p-3">
                <div className="flex items-center gap-2 border-b border-gray-200 pb-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-500 text-white">
                    <Truck className="h-4 w-4" />
                  </span>
                  <span className="text-xs font-semibold text-gray-900">LoadBuddy</span>
                </div>
                <div className="mt-3 rounded-lg rounded-tl-none bg-white p-3 text-xs shadow-sm">
                  <div className="font-semibold text-gray-900">🚛 New load match</div>
                  <div className="mt-1 text-gray-600">Harare → Mutare · 6t</div>
                  <div className="mt-1 font-semibold text-green-700">Offer: $180</div>
                  <div className="mt-2 rounded bg-green-500 px-2 py-1 text-center font-semibold text-white">
                    Tap to view &amp; bid
                  </div>
                </div>
                <div className="mt-1 text-right text-[10px] text-gray-400">09:24 ✓✓</div>
              </div>
            </div>
            <p className="mt-5 text-center text-sm text-gray-500">
              No app to keep open. Matches come to you.
            </p>
          </div>
        </div>
      </section>

      {/* ───────────────────────── EARNINGS CALCULATOR ───────────────────────── */}
      <section id="earnings" className="bg-gray-50/60 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-semibold uppercase tracking-wider text-amber-600">Earnings calculator</span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">See what your backhauls are worth</h2>
            <p className="mt-4 text-lg text-gray-600">Every empty kilometre is money left on the road. Here&apos;s how much.</p>
          </div>
          <div className="mt-14">
            <EarningsCalculator />
          </div>
        </div>
      </section>

      {/* ───────────────────────── TESTIMONIALS ───────────────────────── */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold uppercase tracking-wider text-brand-600">Early users</span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Trusted on both sides of the load</h2>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.name} className="card flex flex-col p-6">
              <Quote className={t.side === 'shipper' ? 'h-7 w-7 text-brand-200' : 'h-7 w-7 text-amber-200'} />
              <blockquote className="mt-3 flex-1 text-gray-800">{t.quote}</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white ${
                    t.side === 'shipper' ? 'bg-brand-700' : 'bg-amber-500'
                  }`}
                >
                  {t.name.slice(0, 2).toUpperCase()}
                </span>
                <span>
                  <span className="block text-sm font-semibold">{t.name}</span>
                  <span className="block text-xs text-gray-500">{t.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ───────────────────────── FEATURES ───────────────────────── */}
      <section className="bg-gray-50/60 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-semibold uppercase tracking-wider text-brand-600">Why LoadBuddy</span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Everything you need to move smarter</h2>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="card group p-6 transition hover:shadow-card-hover">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-700 group-hover:text-white">
                  <f.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────────── WAITLIST ───────────────────────── */}
      <section id="waitlist" className="relative overflow-hidden bg-brand-800 py-20">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-brand-600/40 blur-3xl" />
          <div className="absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-amber-500/20 blur-3xl" />
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-2 lg:px-8">
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Be first when LoadBuddy launches in your city
            </h2>
            <p className="mt-4 text-lg text-brand-100">
              Join the waitlist and we&apos;ll WhatsApp you the moment we go live near you. Whether you
              have loads to move or a truck to fill — your spot is free.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-brand-100 lg:justify-start">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-amber-300" /> Free to join</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-amber-300" /> No credit card</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-amber-300" /> Verified network</span>
            </div>
          </div>
          <WaitlistForm />
        </div>
      </section>

      {/* ───────────────────────── FOOTER ───────────────────────── */}
      <footer className="border-t border-gray-100 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 sm:flex-row">
            <div className="max-w-xs">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-white">
                  <Truck className="h-5 w-5" />
                </span>
                <span className="text-lg font-bold tracking-tight">
                  Load<span className="text-brand-700">buddy</span>
                </span>
              </div>
              <p className="mt-4 text-sm text-gray-500">
                Zimbabwe&apos;s freight exchange. Connecting loads with trucks — and ending the empty
                return trip.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
              <div>
                <div className="text-sm font-semibold text-gray-900">Product</div>
                <ul className="mt-3 space-y-2 text-sm text-gray-500">
                  <li><a href="#how" className="hover:text-gray-900">How it works</a></li>
                  <li><a href="#earnings" className="hover:text-gray-900">Earnings</a></li>
                  <li><a href="#waitlist" className="hover:text-gray-900">Pricing</a></li>
                </ul>
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-900">Company</div>
                <ul className="mt-3 space-y-2 text-sm text-gray-500">
                  <li><a href="#proof" className="hover:text-gray-900">About</a></li>
                  <li><a href="#waitlist" className="hover:text-gray-900">Contact</a></li>
                </ul>
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-900">Connect</div>
                <ul className="mt-3 space-y-2 text-sm text-gray-500">
                  <li>
                    <a href="#" className="flex items-center gap-1.5 hover:text-gray-900">
                      <MessageCircle className="h-4 w-4" /> WhatsApp group
                    </a>
                  </li>
                  <li><a href="#" className="hover:text-gray-900">X / Twitter</a></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-gray-100 pt-6 text-sm text-gray-400 sm:flex-row">
            <span>© {new Date().getFullYear()} LoadBuddy. All rights reserved.</span>
            <span className="flex items-center gap-1.5 font-medium text-gray-500">Made in Zimbabwe 🇿🇼</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
