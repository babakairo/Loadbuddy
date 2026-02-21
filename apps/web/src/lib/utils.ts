import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow } from 'date-fns';
import type { LoadStatus, BidStatus } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | Date): string {
  return format(new Date(date), 'dd MMM yyyy');
}

export function formatDateTime(date: string | Date): string {
  return format(new Date(date), 'dd MMM yyyy, HH:mm');
}

export function timeAgo(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export const ZIMBABWE_CITIES = [
  'Harare',
  'Bulawayo',
  'Mutare',
  'Gweru',
  'Kwekwe',
  'Kadoma',
  'Masvingo',
  'Chinhoyi',
  'Bindura',
  'Beitbridge',
  'Victoria Falls',
  'Zvishavane',
  'Chegutu',
  'Chiredzi',
  'Hwange',
  'Redcliff',
  'Rusape',
  'Norton',
  'Karoi',
  'Kariba',
] as const;

export const CARGO_TYPES = [
  'Agricultural Produce',
  'Construction Materials',
  'Mining Equipment',
  'FMCG',
  'Machinery & Equipment',
  'Steel & Metals',
  'Chemicals',
  'Fertilizers',
  'Timber',
  'Livestock',
  'Refrigerated Goods',
  'General Cargo',
] as const;

export const LOAD_STATUS_CONFIG: Record<
  LoadStatus,
  { label: string; color: string; bgColor: string; dotColor: string }
> = {
  OPEN: {
    label: 'Open',
    color: 'text-blue-700',
    bgColor: 'bg-blue-50 border border-blue-200',
    dotColor: 'bg-blue-500',
  },
  BIDDING: {
    label: 'Bidding',
    color: 'text-amber-700',
    bgColor: 'bg-amber-50 border border-amber-200',
    dotColor: 'bg-amber-500',
  },
  ASSIGNED: {
    label: 'Assigned',
    color: 'text-violet-700',
    bgColor: 'bg-violet-50 border border-violet-200',
    dotColor: 'bg-violet-500',
  },
  IN_TRANSIT: {
    label: 'In Transit',
    color: 'text-orange-700',
    bgColor: 'bg-orange-50 border border-orange-200',
    dotColor: 'bg-orange-500',
  },
  DELIVERED: {
    label: 'Delivered',
    color: 'text-green-700',
    bgColor: 'bg-green-50 border border-green-200',
    dotColor: 'bg-green-500',
  },
  CANCELLED: {
    label: 'Cancelled',
    color: 'text-red-700',
    bgColor: 'bg-red-50 border border-red-200',
    dotColor: 'bg-red-400',
  },
};

export const BID_STATUS_CONFIG: Record<
  BidStatus,
  { label: string; color: string; bgColor: string }
> = {
  PENDING: { label: 'Pending', color: 'text-amber-700', bgColor: 'bg-amber-50 border border-amber-200' },
  ACCEPTED: { label: 'Accepted', color: 'text-green-700', bgColor: 'bg-green-50 border border-green-200' },
  REJECTED: { label: 'Rejected', color: 'text-red-700', bgColor: 'bg-red-50 border border-red-200' },
  WITHDRAWN: { label: 'Withdrawn', color: 'text-gray-600', bgColor: 'bg-gray-100 border border-gray-200' },
};
