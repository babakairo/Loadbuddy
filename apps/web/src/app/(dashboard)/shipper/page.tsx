'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Package, PlusCircle, TrendingUp, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { loadsApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { LoadCard } from '@/components/loads/LoadCard';
import { StatsCard } from '@/components/ui/StatsCard';
import { PageHeader } from '@/components/ui/PageHeader';
import type { Load } from '@/types';

export default function ShipperDashboard() {
  const user = useAuthStore((s) => s.user);

  const { data, isLoading } = useQuery({
    queryKey: ['my-loads'],
    queryFn: () => loadsApi.getMyLoads({ limit: 50 }),
  });

  const loads: Load[] = data?.data?.data?.loads || [];

  const stats = {
    total: loads.length,
    active: loads.filter((l) => ['OPEN', 'BIDDING', 'ASSIGNED', 'IN_TRANSIT'].includes(l.status)).length,
    delivered: loads.filter((l) => l.status === 'DELIVERED').length,
    cancelled: loads.filter((l) => l.status === 'CANCELLED').length,
  };

  const recentLoads = loads.slice(0, 4);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <PageHeader
        title={`Good morning, ${user?.firstName} 👋`}
        subtitle="Here's an overview of your logistics activity"
        action={
          <Link href="/shipper/loads/new" className="btn-primary">
            <PlusCircle className="h-4 w-4" />
            Post a Load
          </Link>
        }
        className="mb-6"
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard
          label="Total Loads"
          value={stats.total}
          icon={<Package className="h-5 w-5" />}
          color="blue"
        />
        <StatsCard
          label="Active"
          value={stats.active}
          icon={<TrendingUp className="h-5 w-5" />}
          color="amber"
        />
        <StatsCard
          label="Delivered"
          value={stats.delivered}
          icon={<CheckCircle2 className="h-5 w-5" />}
          color="green"
        />
        <StatsCard
          label="Cancelled"
          value={stats.cancelled}
          icon={<XCircle className="h-5 w-5" />}
          color="violet"
        />
      </div>

      {/* Recent loads */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-gray-900">Recent Loads</h2>
        <Link href="/shipper/loads" className="text-sm font-medium text-brand-600 hover:text-brand-800">
          View all →
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card h-56 animate-pulse bg-gray-100" />
          ))}
        </div>
      ) : recentLoads.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recentLoads.map((load) => (
            <LoadCard key={load.id} load={load} href={`/shipper/loads/${load.id}`} />
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-brand-50 flex items-center justify-center">
            <Package className="h-7 w-7 text-brand-600" />
          </div>
          <h3 className="text-base font-semibold text-gray-900 mb-1">No loads yet</h3>
          <p className="text-sm text-gray-500 mb-5">Post your first load and start receiving bids from transporters.</p>
          <Link href="/shipper/loads/new" className="btn-primary inline-flex">
            <PlusCircle className="h-4 w-4" />
            Post your first load
          </Link>
        </div>
      )}
    </div>
  );
}
