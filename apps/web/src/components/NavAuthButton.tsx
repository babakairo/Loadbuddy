'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const dashboardFor = (role?: string): string => {
  switch (role) {
    case 'SHIPPER':
      return '/shipper';
    case 'TRANSPORTER':
      return '/transporter';
    case 'ADMIN':
      return '/admin';
    default:
      return '/login';
  }
};

interface NavAuthButtonProps {
  /** Full-width stacked layout for the mobile menu panel. */
  fullWidth?: boolean;
}

/**
 * Tiny auth-aware client island for the nav. Keeping this the only
 * interactive piece lets the rest of the landing page render as a
 * React Server Component (no auth JS on first paint).
 */
export function NavAuthButton({ fullWidth = false }: NavAuthButtonProps) {
  const { isAuthenticated, user, _hasHydrated } = useAuthStore();
  const loggedIn = _hasHydrated && isAuthenticated && Boolean(user);
  const dash = dashboardFor(user?.role);

  const container = fullWidth ? 'flex flex-col gap-2' : 'flex items-center gap-3';

  if (loggedIn) {
    return (
      <div className={container}>
        <Link href={dash} className={`btn-primary ${fullWidth ? 'w-full' : ''}`}>
          Go to dashboard <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className={container}>
      <Link href="/login" className={fullWidth ? 'btn-secondary w-full' : 'btn-ghost'}>
        Sign in
      </Link>
      <Link href="/register" className={`btn-primary ${fullWidth ? 'w-full' : ''}`}>
        Get started <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
