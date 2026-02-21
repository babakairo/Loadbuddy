'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Package, TrendingUp, CheckCircle2, Clock } from 'lucide-react';
import { bidsApi, loadsApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { LoadCard } from '@/components/loads/LoadCard';
import { StatsCard } from '@/components/ui/StatsCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { BidStatusBadge } from '@/components/loads/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Bid, Load } from '@/types';

export default function TransporterDashboard() {
  const user = useAuthStore((s) => s.user);

  const { data: bidsData } = useQuery({
    queryKey: ['my-bids'],
    queryFn: () => bidsApi.getMyBids({ limit: 50 }),
  });

  const { data: loadsData, isLoading } = useQuery({
    queryKey: ['available-loads'],
    queryFn: () => loadsApi.getLoads({ status: 'OPEN', limit: 6 }),
  });

  const bids: Bid[] = bidsData?.data?.data?.bids || [];
  const loads: Load[] = loadsData?.data?.data?.loads || [];

  const stats = {
    totalBids: bids.length,
    pending: bids.filter((b) => b.status === 'PENDING').length,
    won: bids.filter((b) => b.status === 'ACCEPTED').length,
    activeLoads: bids.filter((b) => b.status === 'ACCEPTED' && b.load && ['ASSIGNED', 'IN_TRANSIT'].includes(b.load.status)).length,
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <PageHeader
        title={`Welcome, ${user?.firstName} 👋`}
        subtitle="Browse available loads and manage your bids"
        action={
          <Link href="/transporter/loads" className="btn-primary">
            <Package className="h-4 w-4" />
            Browse Loads
          </Link>
        }
        className="mb-6"
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard label="Total Bids" value={stats.totalBids} icon={<TrendingUp className="h-5 w-5" />} color="blue" />
        <StatsCard label="Pending Bids" value={stats.pending} icon={<Clock className="h-5 w-5" />} color="amber" />
        <StatsCard label="Won Bids" value={stats.won} icon={<CheckCircle2 className="h-5 w-5" />} color="green" />
        <StatsCard label="Active Jobs" value={stats.activeLoads} icon={<Package className="h-5 w-5" />} color="violet" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Available loads */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">Available Loads</h2>
            <Link href="/transporter/loads" className="text-sm font-medium text-brand-600 hover:text-brand-800">
              Browse all →
            </Link>
          </div>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <div key={i} className="card h-48 animate-pulse bg-gray-100" />)}
            </div>
          ) : loads.length > 0 ? (
            <div className="space-y-3">
              {loads.map((load) => (
                <LoadCard key={load.id} load={load} href={`/transporter/loads/${load.id}`} showShipper />
              ))}
            </div>
          ) : (
            <div className="card p-8 text-center text-gray-500 text-sm">No loads available right now.</div>
          )}
        </div>

        {/* Recent bids */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">Recent Bids</h2>
            <Link href="/transporter/bids" className="text-sm font-medium text-brand-600 hover:text-brand-800">
              View all →
            </Link>
          </div>

          {bids.length > 0 ? (
            <div className="space-y-2.5">
              {bids.slice(0, 5).map((bid) => (
                <div key={bid.id} className="card p-3.5">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="text-sm font-medium text-gray-900 truncate">
                      {bid.load?.pickupCity} → {bid.load?.deliveryCity}
                    </div>
                    <BidStatusBadge status={bid.status} />
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="font-semibold text-gray-700">{formatCurrency(bid.proposedPrice)}</span>
                    <span>·</span>
                    <span>{bid.load ? formatDate(bid.load.pickupDate) : ''}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card p-6 text-center text-gray-500 text-sm">
              No bids yet. Start bidding on available loads!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
