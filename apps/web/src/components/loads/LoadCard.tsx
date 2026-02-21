'use client';

import Link from 'next/link';
import { MapPin, Calendar, Weight, DollarSign, Users, ArrowRight } from 'lucide-react';
import { formatCurrency, formatDate, cn } from '@/lib/utils';
import { LoadStatusBadge } from './StatusBadge';
import type { Load } from '@/types';

interface LoadCardProps {
  load: Load;
  href: string;
  showShipper?: boolean;
  showBidCount?: boolean;
}

export function LoadCard({ load, href, showShipper = false, showBidCount = true }: LoadCardProps) {
  return (
    <Link href={href} className="group block">
      <div className="card p-5 transition-all duration-150 hover:shadow-card-hover hover:-translate-y-px">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex-1 min-w-0">
            {/* Route */}
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 mb-1">
              <MapPin className="h-3.5 w-3.5 text-brand-500 flex-shrink-0" />
              <span className="truncate">{load.pickupCity}</span>
              <ArrowRight className="h-3.5 w-3.5 text-gray-300 flex-shrink-0" />
              <span className="truncate">{load.deliveryCity}</span>
            </div>
            {/* Cargo type */}
            <p className="text-xs text-gray-500">{load.cargoType}</p>
          </div>
          <LoadStatusBadge status={load.status} />
        </div>

        {/* Description */}
        <p className="text-sm text-gray-600 line-clamp-2 mb-4 leading-relaxed">{load.description}</p>

        {/* Details grid */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="rounded-lg bg-gray-50 p-2.5 text-center">
            <Weight className="h-3.5 w-3.5 text-gray-400 mx-auto mb-1" />
            <p className="text-sm font-semibold text-gray-900">{load.tonnage}t</p>
            <p className="text-xs text-gray-400">Tonnage</p>
          </div>
          <div className="rounded-lg bg-gray-50 p-2.5 text-center">
            <DollarSign className="h-3.5 w-3.5 text-gray-400 mx-auto mb-1" />
            <p className="text-sm font-semibold text-gray-900">{formatCurrency(load.budget)}</p>
            <p className="text-xs text-gray-400">Budget</p>
          </div>
          <div className="rounded-lg bg-gray-50 p-2.5 text-center">
            <Calendar className="h-3.5 w-3.5 text-gray-400 mx-auto mb-1" />
            <p className="text-sm font-semibold text-gray-900">{formatDate(load.pickupDate)}</p>
            <p className="text-xs text-gray-400">Pickup</p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex items-center gap-3">
            {showShipper && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <div className="h-5 w-5 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 text-xs font-semibold">
                  {load.shipper.firstName[0]}
                </div>
                {load.shipper.firstName} {load.shipper.lastName}
              </div>
            )}
            {showBidCount && (
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <Users className="h-3.5 w-3.5" />
                <span>{load._count?.bids ?? 0} bid{load._count?.bids !== 1 ? 's' : ''}</span>
              </div>
            )}
          </div>
          <span className="text-xs font-medium text-brand-600 group-hover:text-brand-800 transition-colors">
            View details →
          </span>
        </div>
      </div>
    </Link>
  );
}
