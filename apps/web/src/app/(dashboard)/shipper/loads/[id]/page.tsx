'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  MapPin, Calendar, Weight, DollarSign, Phone, ArrowLeft,
  CheckCircle, Star, Truck, AlertTriangle, Loader2, XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { loadsApi } from '@/lib/api';
import { formatCurrency, formatDate, formatDateTime, timeAgo } from '@/lib/utils';
import { LoadStatusBadge, BidStatusBadge } from '@/components/loads/StatusBadge';
import type { Bid } from '@/types';

export default function LoadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [confirmCancel, setConfirmCancel] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['load', id],
    queryFn: () => loadsApi.getLoad(id),
  });

  const load = data?.data?.data;

  const acceptBid = useMutation({
    mutationFn: (bidId: string) => loadsApi.acceptBid(id, bidId),
    onSuccess: () => {
      toast.success('Bid accepted! Load has been assigned.');
      queryClient.invalidateQueries({ queryKey: ['load', id] });
      queryClient.invalidateQueries({ queryKey: ['my-loads'] });
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Failed to accept bid'),
  });

  const cancelLoad = useMutation({
    mutationFn: () => loadsApi.cancelLoad(id),
    onSuccess: () => {
      toast.success('Load cancelled');
      queryClient.invalidateQueries({ queryKey: ['my-loads'] });
      router.push('/shipper/loads');
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Failed to cancel'),
  });

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  if (!load) return <div className="p-6 text-gray-500">Load not found.</div>;

  const canAcceptBids = load.status === 'BIDDING' || load.status === 'OPEN';
  const canCancel = !['IN_TRANSIT', 'DELIVERED', 'CANCELLED'].includes(load.status);
  const pendingBids = (load.bids || []).filter((b: Bid) => b.status === 'PENDING');
  const acceptedBid = (load.bids || []).find((b: Bid) => b.status === 'ACCEPTED');

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Back */}
      <button onClick={() => router.back()} className="btn-ghost mb-4 -ml-2">
        <ArrowLeft className="h-4 w-4" /> Back to loads
      </button>

      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-xl font-bold text-gray-900">
              {load.pickupCity} → {load.deliveryCity}
            </h1>
            <LoadStatusBadge status={load.status} />
          </div>
          <p className="text-sm text-gray-500">{load.cargoType} · Posted {timeAgo(load.createdAt)}</p>
        </div>
        {canCancel && (
          <button
            onClick={() => setConfirmCancel(true)}
            className="btn-secondary text-red-600 border-red-200 hover:bg-red-50"
          >
            <XCircle className="h-4 w-4" /> Cancel Load
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Load details */}
        <div className="lg:col-span-2 space-y-4">
          {/* Info card */}
          <div className="card p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Load Details</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
              <div className="text-center rounded-lg bg-gray-50 p-3">
                <Weight className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                <p className="text-base font-bold text-gray-900">{load.tonnage}t</p>
                <p className="text-xs text-gray-400">Tonnage</p>
              </div>
              <div className="text-center rounded-lg bg-gray-50 p-3">
                <DollarSign className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                <p className="text-base font-bold text-gray-900">{formatCurrency(load.budget)}</p>
                <p className="text-xs text-gray-400">Budget</p>
              </div>
              <div className="text-center rounded-lg bg-gray-50 p-3">
                <Calendar className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                <p className="text-sm font-bold text-gray-900">{formatDate(load.pickupDate)}</p>
                <p className="text-xs text-gray-400">Pickup</p>
              </div>
              <div className="text-center rounded-lg bg-gray-50 p-3">
                <Calendar className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                <p className="text-sm font-bold text-gray-900">{formatDate(load.deliveryDeadline)}</p>
                <p className="text-xs text-gray-400">Deadline</p>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-4">
              <p className="text-sm font-medium text-gray-700 mb-1">Description</p>
              <p className="text-sm text-gray-600 leading-relaxed">{load.description}</p>
            </div>

            {load.contactPhone && (
              <div className="flex items-center gap-2 mt-3 text-sm text-gray-600">
                <Phone className="h-4 w-4 text-gray-400" />
                {load.contactPhone}
              </div>
            )}
          </div>

          {/* Accepted bid */}
          {acceptedBid && (
            <div className="card p-5 border-green-200 bg-green-50">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <h2 className="text-sm font-semibold text-green-800">Winning Bid</h2>
              </div>
              <BidRow bid={acceptedBid} onAccept={() => {}} canAccept={false} isAccepting={false} />
            </div>
          )}

          {/* Pending bids */}
          {canAcceptBids && pendingBids.length > 0 && (
            <div className="card p-5">
              <h2 className="text-sm font-semibold text-gray-900 mb-4">
                Bids ({pendingBids.length})
                <span className="ml-2 text-xs font-normal text-gray-400">sorted by price</span>
              </h2>
              <div className="space-y-3">
                {pendingBids.map((bid: Bid) => (
                  <BidRow
                    key={bid.id}
                    bid={bid}
                    onAccept={() => acceptBid.mutate(bid.id)}
                    canAccept={canAcceptBids}
                    isAccepting={acceptBid.isPending}
                    isLowest={pendingBids[0]?.id === bid.id}
                  />
                ))}
              </div>
            </div>
          )}

          {load.status === 'OPEN' && (load.bids?.length ?? 0) === 0 && (
            <div className="card p-8 text-center">
              <Truck className="h-8 w-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No bids yet. Transporters will start bidding soon.</p>
            </div>
          )}
        </div>

        {/* Status timeline */}
        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Status History</h2>
            <div className="space-y-3">
              {(load.statusHistory || []).map((h: any, i: number) => (
                <div key={h.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className={`h-2.5 w-2.5 rounded-full mt-1 ${i === 0 ? 'bg-brand-500' : 'bg-gray-300'}`} />
                    {i < (load.statusHistory?.length ?? 0) - 1 && (
                      <div className="w-px flex-1 bg-gray-200 mt-1 mb-1 min-h-[16px]" />
                    )}
                  </div>
                  <div className="pb-3">
                    <LoadStatusBadge status={h.toStatus} size="sm" />
                    <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(h.createdAt)}</p>
                    {h.notes && <p className="text-xs text-gray-500 mt-0.5">{h.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Cancel confirmation */}
      {confirmCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setConfirmCancel(false)} />
          <div className="relative card p-6 max-w-sm w-full mx-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="rounded-full bg-red-100 p-2">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <h3 className="font-semibold text-gray-900">Cancel this load?</h3>
            </div>
            <p className="text-sm text-gray-500 mb-5">This will reject all pending bids and cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmCancel(false)} className="btn-secondary flex-1">Keep</button>
              <button
                onClick={() => { setConfirmCancel(false); cancelLoad.mutate(); }}
                disabled={cancelLoad.isPending}
                className="btn-danger flex-1"
              >
                {cancelLoad.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Cancel Load'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function BidRow({
  bid, onAccept, canAccept, isAccepting, isLowest,
}: {
  bid: Bid;
  onAccept: () => void;
  canAccept: boolean;
  isAccepting: boolean;
  isLowest?: boolean;
}) {
  const profile = bid.transporter?.transporterProfile;
  return (
    <div className={`rounded-xl border p-4 ${isLowest && canAccept ? 'border-brand-200 bg-brand-50/50' : 'border-gray-100 bg-white'}`}>
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-semibold text-sm flex-shrink-0">
            {bid.transporter.firstName[0]}{bid.transporter.lastName[0]}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-semibold text-gray-900">
                {bid.transporter.firstName} {bid.transporter.lastName}
              </p>
              {profile?.isVerified && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-blue-100 px-1.5 py-0.5 text-xs font-medium text-blue-700">
                  <CheckCircle className="h-2.5 w-2.5" /> Verified
                </span>
              )}
              {isLowest && canAccept && (
                <span className="rounded-full bg-green-100 px-1.5 py-0.5 text-xs font-medium text-green-700">
                  Lowest
                </span>
              )}
            </div>
            {profile?.companyName && (
              <p className="text-xs text-gray-500">{profile.companyName}</p>
            )}
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-lg font-bold text-gray-900">{formatCurrency(bid.proposedPrice)}</p>
          <p className="text-xs text-gray-400">Pickup: {formatDate(bid.proposedPickupDate)}</p>
        </div>
      </div>

      {profile && (
        <div className="flex items-center gap-3 mb-2 text-xs text-gray-500">
          {profile.rating > 0 && (
            <span className="flex items-center gap-0.5">
              <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
              {profile.rating.toFixed(1)} ({profile.ratingCount})
            </span>
          )}
          <span>{profile.totalDeliveries} deliveries</span>
          <span>{profile.vehicleCapacity}t capacity</span>
        </div>
      )}

      {bid.note && (
        <p className="text-xs text-gray-600 bg-gray-50 rounded-lg p-2.5 mb-3 italic">
          &ldquo;{bid.note}&rdquo;
        </p>
      )}

      {canAccept && bid.status === 'PENDING' && (
        <button
          onClick={onAccept}
          disabled={isAccepting}
          className="btn-primary w-full text-sm py-2"
        >
          {isAccepting ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Accepting...</> : 'Accept this bid'}
        </button>
      )}

      {bid.status !== 'PENDING' && <BidStatusBadge status={bid.status} />}
    </div>
  );
}
