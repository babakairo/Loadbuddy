'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, user, _hasHydrated } = useAuthStore();

  useEffect(() => {
    if (!_hasHydrated) return;
    if (!isAuthenticated || !user) {
      router.replace('/login');
      return;
    }
    switch (user.role) {
      case 'SHIPPER':     router.replace('/shipper');     break;
      case 'TRANSPORTER': router.replace('/transporter'); break;
      case 'ADMIN':       router.replace('/admin');       break;
      default:            router.replace('/login');
    }
  }, [isAuthenticated, user, _hasHydrated, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="flex items-center gap-3 text-gray-500">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
        <span className="text-sm">Redirecting...</span>
      </div>
    </div>
  );
}
