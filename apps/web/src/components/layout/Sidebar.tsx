'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Truck,
  PlusCircle,
  ClipboardList,
  Users,
  BarChart3,
  Settings,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { authApi } from '@/lib/api';
import toast from 'react-hot-toast';
import type { Role } from '@/types';

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

const SHIPPER_NAV: NavItem[] = [
  { href: '/shipper', label: 'Dashboard', icon: <LayoutDashboard className="h-4.5 w-4.5" /> },
  { href: '/shipper/loads', label: 'My Loads', icon: <Package className="h-4.5 w-4.5" /> },
  { href: '/shipper/loads/new', label: 'Post Load', icon: <PlusCircle className="h-4.5 w-4.5" /> },
];

const TRANSPORTER_NAV: NavItem[] = [
  { href: '/transporter', label: 'Dashboard', icon: <LayoutDashboard className="h-4.5 w-4.5" /> },
  { href: '/transporter/loads', label: 'Available Loads', icon: <Package className="h-4.5 w-4.5" /> },
  { href: '/transporter/bids', label: 'My Bids', icon: <ClipboardList className="h-4.5 w-4.5" /> },
];

const ADMIN_NAV: NavItem[] = [
  { href: '/admin', label: 'Dashboard', icon: <BarChart3 className="h-4.5 w-4.5" /> },
  { href: '/admin/loads', label: 'All Loads', icon: <Package className="h-4.5 w-4.5" /> },
  { href: '/admin/users', label: 'Users', icon: <Users className="h-4.5 w-4.5" /> },
  { href: '/admin/transporters', label: 'Transporters', icon: <Truck className="h-4.5 w-4.5" /> },
];

const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  SHIPPER: SHIPPER_NAV,
  TRANSPORTER: TRANSPORTER_NAV,
  ADMIN: ADMIN_NAV,
};

const ROLE_LABELS: Record<Role, string> = {
  SHIPPER: 'Shipper',
  TRANSPORTER: 'Transporter',
  ADMIN: 'Admin',
};

const ROLE_COLORS: Record<Role, string> = {
  SHIPPER: 'bg-blue-100 text-blue-700',
  TRANSPORTER: 'bg-amber-100 text-amber-700',
  ADMIN: 'bg-violet-100 text-violet-700',
};

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  if (!user) return null;

  const navItems = NAV_BY_ROLE[user.role] || [];

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('lb_refresh_token');
      if (refreshToken) await authApi.logout(refreshToken);
    } catch {}
    logout();
    router.push('/login');
    toast.success('Logged out successfully');
  };

  return (
    <aside className="flex h-full w-[var(--sidebar-width)] flex-col border-r border-gray-100 bg-white">
      {/* Brand */}
      <div className="flex h-16 items-center gap-2.5 border-b border-gray-100 px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-700">
          <svg className="h-4.5 w-4.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
          </svg>
        </div>
        <span className="text-lg font-bold text-gray-900 tracking-tight">Loadbuddy</span>
      </div>

      {/* User info */}
      <div className="border-b border-gray-100 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-brand-700 font-semibold text-sm flex-shrink-0">
            {user.firstName[0]}{user.lastName[0]}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-gray-900 truncate">
              {user.firstName} {user.lastName}
            </p>
            <span className={cn('inline-block rounded-full px-2 py-0.5 text-xs font-medium', ROLE_COLORS[user.role])}>
              {ROLE_LABELS[user.role]}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto sidebar-scroll px-3 py-3">
        <p className="mb-1.5 px-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Menu
        </p>
        <ul className="space-y-0.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/' + user.role.toLowerCase() && pathname.startsWith(item.href));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                  )}
                >
                  <span className={cn(isActive ? 'text-brand-600' : 'text-gray-400')}>
                    {item.icon}
                  </span>
                  <span className="flex-1">{item.label}</span>
                  {isActive && <ChevronRight className="h-3.5 w-3.5 text-brand-400" />}
                  {item.badge !== undefined && (
                    <span className="ml-auto flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-brand-600 px-1 text-xs font-semibold text-white">
                      {item.badge}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom actions */}
      <div className="border-t border-gray-100 px-3 py-3 space-y-0.5">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 transition-all hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="h-4.5 w-4.5 text-gray-400" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
