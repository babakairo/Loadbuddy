import type { Metadata } from 'next';
import { RegistrationForm } from '@/components/auth/RegistrationForm';
import type { FormMode } from '@/types/registration';

const TITLE = "Join LoadBuddy — Zimbabwe's freight exchange";
const DESCRIPTION =
  "Join the waitlist for LoadBuddy, Zimbabwe's first backhaul freight matching platform.";
const URL = 'https://loadbuddy.co.zw/register';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { absolute: TITLE },
    description: DESCRIPTION,
    alternates: { canonical: URL },
    openGraph: {
      title: TITLE,
      description: DESCRIPTION,
      url: URL,
      siteName: 'LoadBuddy',
      type: 'website',
      locale: 'en_ZW',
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
}

export default function RegisterPage() {
  // "live" enables full registration; anything else (incl. unset) stays "waitlist".
  const mode: FormMode = process.env.NEXT_PUBLIC_LAUNCH_MODE === 'live' ? 'live' : 'waitlist';
  return <RegistrationForm mode={mode} />;
}
