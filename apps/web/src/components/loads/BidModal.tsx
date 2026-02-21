'use client';

import { Fragment } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, DollarSign, Calendar, MessageSquare, Loader2, TrendingDown } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { bidsApi } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Load, CreateBidForm } from '@/types';

const bidSchema = z.object({
  proposedPrice: z.number().min(1, 'Enter a valid price').positive(),
  proposedPickupDate: z.string().min(1, 'Select a pickup date'),
  note: z.string().max(500).optional(),
});

interface BidModalProps {
  load: Load;
  onClose: () => void;
}

export function BidModal({ load, onClose }: BidModalProps) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CreateBidForm>({
    resolver: zodResolver(bidSchema),
    defaultValues: {
      proposedPickupDate: load.pickupDate.split('T')[0],
    },
  });

  const proposedPrice = watch('proposedPrice');
  const savings = load.budget - (proposedPrice || 0);

  const submitBid = useMutation({
    mutationFn: (data: CreateBidForm) => bidsApi.submitBid(load.id, data),
    onSuccess: () => {
      toast.success('Bid submitted successfully!');
      queryClient.invalidateQueries({ queryKey: ['loads'] });
      queryClient.invalidateQueries({ queryKey: ['load', load.id] });
      queryClient.invalidateQueries({ queryKey: ['my-bids'] });
      onClose();
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || 'Failed to submit bid';
      toast.error(msg);
    },
  });

  const onSubmit = (data: CreateBidForm) => {
    submitBid.mutate({ ...data, proposedPrice: Number(data.proposedPrice) });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-lg mx-4 card p-0 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Submit Bid</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {load.pickupCity} → {load.deliveryCity} · {load.tonnage}t
            </p>
          </div>
          <button onClick={onClose} className="btn-ghost p-1.5 rounded-lg">
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Load budget highlight */}
        <div className="mx-6 mt-4 rounded-lg bg-brand-50 border border-brand-100 p-3 flex items-center justify-between">
          <div>
            <p className="text-xs text-brand-600 font-medium">Shipper&apos;s budget</p>
            <p className="text-xl font-bold text-brand-800">{formatCurrency(load.budget)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Pickup by</p>
            <p className="text-sm font-semibold text-gray-700">{formatDate(load.pickupDate)}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-4 space-y-4">
          {/* Proposed price */}
          <div>
            <label className="label">Your price (USD)</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="number"
                className="input pl-9"
                placeholder="Enter your proposed price"
                {...register('proposedPrice', { valueAsNumber: true })}
              />
            </div>
            {errors.proposedPrice && <p className="mt-1 text-xs text-red-600">{errors.proposedPrice.message}</p>}
            {proposedPrice > 0 && (
              <div className={`mt-1.5 flex items-center gap-1 text-xs ${savings >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                <TrendingDown className="h-3.5 w-3.5" />
                {savings >= 0
                  ? `${formatCurrency(savings)} below budget — competitive bid`
                  : `${formatCurrency(Math.abs(savings))} above budget`}
              </div>
            )}
          </div>

          {/* Proposed pickup date */}
          <div>
            <label className="label">Proposed pickup date</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="date"
                className="input pl-9"
                min={new Date().toISOString().split('T')[0]}
                {...register('proposedPickupDate')}
              />
            </div>
            {errors.proposedPickupDate && <p className="mt-1 text-xs text-red-600">{errors.proposedPickupDate.message}</p>}
          </div>

          {/* Note */}
          <div>
            <label className="label">
              Message to shipper <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <div className="relative">
              <MessageSquare className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <textarea
                rows={3}
                className="input pl-9 resize-none"
                placeholder="Describe your experience, vehicle type, or any notes..."
                {...register('note')}
              />
            </div>
            {errors.note && <p className="mt-1 text-xs text-red-600">{errors.note.message}</p>}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitBid.isPending}
              className="btn-primary flex-1"
            >
              {submitBid.isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Submitting...</>
              ) : (
                'Submit bid'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
