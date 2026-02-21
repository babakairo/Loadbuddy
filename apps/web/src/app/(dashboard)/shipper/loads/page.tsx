'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { PlusCircle, Search } from 'lucide-react';
import { loadsApi } from '@/lib/api';
import { LoadCard } from '@/components/loads/LoadCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { cn } from '@/lib/utils';
import type { Load, LoadStatus } from '@/types';

const STATUS_FILTERS: { value: LoadStatus | 'ALL'; label: string }[] = [
  { value: 'ALL',       label: 'All' },
  { value: 'OPEN',      label: 'Open' },
  { value: 'BIDDING',   label: 'Bidding' },
  { value: 'ASSIGNED',  label: 'Assigned' },
  { value: 'IN_TRANSIT',label: 'In Transit' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export default function ShipperLoadsPage() {
  const [statusFilter, setStatusFilter] = useState<LoadStatus | 'ALL'>('ALL');
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['my-loads', statusFilter],
    queryFn: () => loadsApi.getMyLoads({
      status: statusFilter === 'ALL' ? undefined : statusFilter,
      limit: 50,
    }),
  });

  const loads: Load[] = data?.data?.data?.loads || [];

  const filtered = search
    ? loads.filter((l) =>
        l.pickupCity.toLowerCase().includes(search.toLowerCase()) ||
        l.deliveryCity.toLowerCase().includes(search.toLowerCase()) ||
        l.description.toLowerCase().includes(search.toLowerCase()),
      )
    : loads;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <PageHeader
        title="My Loads"
        subtitle={`${loads.length} load${loads.length !== 1 ? 's' : ''} total`}
        action={
          <Link href="/shipper/loads/new" className="btn-primary">
            <PlusCircle className="h-4 w-4" />
            Post Load
          </Link>
        }
        className="mb-6"
      />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        {/* Status tabs */}
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-all',
                statusFilter === f.value
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
          <input
            className="input pl-8 h-9 text-xs"
            placeholder="Search loads..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Load grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="card h-56 animate-pulse bg-gray-100" />)}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((load) => (
            <LoadCard key={load.id} load={load} href={`/shipper/loads/${load.id}`} />
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <p className="text-gray-500 text-sm">No loads found for the selected filter.</p>
        </div>
      )}
    </div>
  );
}
