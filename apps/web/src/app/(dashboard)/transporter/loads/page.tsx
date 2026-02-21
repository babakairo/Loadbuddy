'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, SlidersHorizontal } from 'lucide-react';
import { loadsApi } from '@/lib/api';
import { LoadCard } from '@/components/loads/LoadCard';
import { BidModal } from '@/components/loads/BidModal';
import { PageHeader } from '@/components/ui/PageHeader';
import { ZIMBABWE_CITIES } from '@/lib/utils';
import type { Load } from '@/types';

export default function TransporterLoadsPage() {
  const [selectedLoad, setSelectedLoad] = useState<Load | null>(null);
  const [filters, setFilters] = useState({
    pickupCity: '',
    deliveryCity: '',
    minBudget: '',
    maxBudget: '',
    search: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['available-loads', filters],
    queryFn: () =>
      loadsApi.getLoads({
        pickupCity: filters.pickupCity || undefined,
        deliveryCity: filters.deliveryCity || undefined,
        minBudget: filters.minBudget ? Number(filters.minBudget) : undefined,
        maxBudget: filters.maxBudget ? Number(filters.maxBudget) : undefined,
        limit: 50,
      }),
  });

  const loads: Load[] = data?.data?.data?.loads || [];
  const filtered = filters.search
    ? loads.filter((l) =>
        l.description.toLowerCase().includes(filters.search.toLowerCase()) ||
        l.cargoType.toLowerCase().includes(filters.search.toLowerCase()),
      )
    : loads;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <PageHeader
        title="Available Loads"
        subtitle={`${filtered.length} loads available for bidding`}
        className="mb-6"
      />

      {/* Filters */}
      <div className="card p-4 mb-5">
        <div className="flex items-center gap-2 mb-3">
          <SlidersHorizontal className="h-4 w-4 text-gray-400" />
          <span className="text-sm font-medium text-gray-700">Filters</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
          <div>
            <label className="label text-xs">From city</label>
            <select
              className="select text-sm h-9"
              value={filters.pickupCity}
              onChange={(e) => setFilters((f) => ({ ...f, pickupCity: e.target.value }))}
            >
              <option value="">Any city</option>
              {ZIMBABWE_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label text-xs">To city</label>
            <select
              className="select text-sm h-9"
              value={filters.deliveryCity}
              onChange={(e) => setFilters((f) => ({ ...f, deliveryCity: e.target.value }))}
            >
              <option value="">Any city</option>
              {ZIMBABWE_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label text-xs">Min budget ($)</label>
            <input
              type="number"
              className="input h-9 text-sm"
              placeholder="0"
              value={filters.minBudget}
              onChange={(e) => setFilters((f) => ({ ...f, minBudget: e.target.value }))}
            />
          </div>
          <div>
            <label className="label text-xs">Max budget ($)</label>
            <input
              type="number"
              className="input h-9 text-sm"
              placeholder="No limit"
              value={filters.maxBudget}
              onChange={(e) => setFilters((f) => ({ ...f, maxBudget: e.target.value }))}
            />
          </div>
          <div className="relative">
            <label className="label text-xs">Search</label>
            <Search className="absolute left-3 top-[calc(50%+0.4rem)] -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
            <input
              className="input h-9 text-sm pl-8"
              placeholder="Cargo type..."
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            />
          </div>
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
            <div key={load.id} className="relative group">
              <LoadCard load={load} href="#" showShipper />
              {/* Bid overlay on hover */}
              <div className="absolute bottom-5 right-5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => { e.preventDefault(); setSelectedLoad(load); }}
                  className="btn-primary text-xs py-1.5 px-3 shadow-lg"
                >
                  Place Bid
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center text-sm text-gray-500">
          No loads match your filters. Try adjusting the search criteria.
        </div>
      )}

      {/* Bid modal */}
      {selectedLoad && (
        <BidModal load={selectedLoad} onClose={() => setSelectedLoad(null)} />
      )}
    </div>
  );
}
