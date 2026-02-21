'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Loader2, MapPin, Weight, DollarSign, Calendar, FileText, Truck } from 'lucide-react';
import { loadsApi } from '@/lib/api';
import { ZIMBABWE_CITIES, CARGO_TYPES } from '@/lib/utils';
import type { CreateLoadForm } from '@/types';

const schema = z.object({
  pickupCity: z.string().min(2, 'Select a pickup city'),
  deliveryCity: z.string().min(2, 'Select a delivery city'),
  tonnage: z.number().positive('Tonnage must be positive').max(100),
  description: z.string().min(10, 'Provide a detailed description (min 10 chars)'),
  cargoType: z.string().min(1, 'Select cargo type'),
  budget: z.number().positive('Budget must be positive'),
  pickupDate: z.string().min(1, 'Select a pickup date'),
  deliveryDeadline: z.string().min(1, 'Select a delivery deadline'),
  contactPhone: z.string().optional(),
  notes: z.string().optional(),
}).refine(
  (data) => data.pickupCity !== data.deliveryCity,
  { message: 'Pickup and delivery cities must be different', path: ['deliveryCity'] }
).refine(
  (data) => new Date(data.deliveryDeadline) > new Date(data.pickupDate),
  { message: 'Deadline must be after pickup date', path: ['deliveryDeadline'] }
);

export function CreateLoadForm() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateLoadForm>({
    resolver: zodResolver(schema),
    defaultValues: { cargoType: 'General Cargo' },
  });

  const createLoad = useMutation({
    mutationFn: (data: CreateLoadForm) => loadsApi.createLoad(data),
    onSuccess: (res) => {
      toast.success('Load posted successfully!');
      queryClient.invalidateQueries({ queryKey: ['my-loads'] });
      router.push(`/shipper/loads/${res.data.data.id}`);
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || 'Failed to post load';
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg);
    },
  });

  return (
    <form onSubmit={handleSubmit((data) => createLoad.mutate({
      ...data,
      tonnage: Number(data.tonnage),
      budget: Number(data.budget),
    }))} className="space-y-6">

      {/* Route */}
      <div className="card p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-brand-600" /> Route Details
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Pickup city</label>
            <select className="select" {...register('pickupCity')}>
              <option value="">Select city...</option>
              {ZIMBABWE_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {errors.pickupCity && <p className="mt-1 text-xs text-red-600">{errors.pickupCity.message}</p>}
          </div>
          <div>
            <label className="label">Delivery city</label>
            <select className="select" {...register('deliveryCity')}>
              <option value="">Select city...</option>
              {ZIMBABWE_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {errors.deliveryCity && <p className="mt-1 text-xs text-red-600">{errors.deliveryCity.message}</p>}
          </div>
        </div>
      </div>

      {/* Cargo */}
      <div className="card p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Truck className="h-4 w-4 text-brand-600" /> Cargo Details
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Cargo type</label>
            <select className="select" {...register('cargoType')}>
              {CARGO_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Tonnage (metric tons)</label>
            <div className="relative">
              <Weight className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="100"
                className="input pl-9"
                placeholder="e.g. 10"
                {...register('tonnage', { valueAsNumber: true })}
              />
            </div>
            {errors.tonnage && <p className="mt-1 text-xs text-red-600">{errors.tonnage.message}</p>}
          </div>
        </div>

        <div className="mt-4">
          <label className="label">Description</label>
          <textarea
            rows={3}
            className="input resize-none"
            placeholder="Describe the cargo in detail — type, packaging, special handling requirements..."
            {...register('description')}
          />
          {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>}
        </div>
      </div>

      {/* Budget & Dates */}
      <div className="card p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Calendar className="h-4 w-4 text-brand-600" /> Budget & Schedule
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="label">Maximum budget (USD)</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="number"
                min="50"
                className="input pl-9"
                placeholder="1200"
                {...register('budget', { valueAsNumber: true })}
              />
            </div>
            {errors.budget && <p className="mt-1 text-xs text-red-600">{errors.budget.message}</p>}
          </div>
          <div>
            <label className="label">Pickup date</label>
            <input
              type="date"
              className="input"
              min={new Date().toISOString().split('T')[0]}
              {...register('pickupDate')}
            />
            {errors.pickupDate && <p className="mt-1 text-xs text-red-600">{errors.pickupDate.message}</p>}
          </div>
          <div>
            <label className="label">Delivery deadline</label>
            <input
              type="date"
              className="input"
              min={new Date().toISOString().split('T')[0]}
              {...register('deliveryDeadline')}
            />
            {errors.deliveryDeadline && <p className="mt-1 text-xs text-red-600">{errors.deliveryDeadline.message}</p>}
          </div>
        </div>
      </div>

      {/* Additional */}
      <div className="card p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <FileText className="h-4 w-4 text-brand-600" /> Additional Info
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Contact phone <span className="text-gray-400 font-normal">(optional)</span></label>
            <input
              className="input"
              placeholder="+263 77 1 234 567"
              {...register('contactPhone')}
            />
          </div>
        </div>
        <div className="mt-4">
          <label className="label">Internal notes <span className="text-gray-400 font-normal">(optional)</span></label>
          <textarea
            rows={2}
            className="input resize-none"
            placeholder="Any special requirements for transporters..."
            {...register('notes')}
          />
        </div>
      </div>

      {/* Submit */}
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => router.back()} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting || createLoad.isPending} className="btn-primary">
          {createLoad.isPending ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Posting load...</>
          ) : (
            'Post load'
          )}
        </button>
      </div>
    </form>
  );
}
