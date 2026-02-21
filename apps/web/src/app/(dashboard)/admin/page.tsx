'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Users, Package, TrendingUp, Truck, CheckCircle2,
  Clock, AlertTriangle, BarChart3, MapPin,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '@/lib/api';
import { StatsCard } from '@/components/ui/StatsCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { LoadStatusBadge } from '@/components/loads/StatusBadge';
import { formatCurrency, formatDate, timeAgo } from '@/lib/utils';
import type { DashboardStats, Load, User } from '@/types';

export default function AdminDashboard() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminApi.getDashboard(),
    refetchInterval: 30000, // refresh every 30s
  });

  const { data: usersData } = useQuery({
    queryKey: ['admin-users-pending'],
    queryFn: () => adminApi.getUsers({ status: 'PENDING_VERIFICATION', limit: 10 }),
  });

  const updateStatus = useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: string }) =>
      adminApi.updateUserStatus(userId, status),
    onSuccess: () => {
      toast.success('User status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-users-pending'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
    onError: () => toast.error('Failed to update user status'),
  });

  const stats: DashboardStats = data?.data?.data;
  const pendingUsers: User[] = usersData?.data?.data?.users || [];

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => <div key={i} className="card h-24 animate-pulse bg-gray-100" />)}
        </div>
      </div>
    );
  }

  if (!stats) return <div className="p-6 text-gray-500">Loading...</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PageHeader
        title="Admin Dashboard"
        subtitle="Platform overview and operations management"
        className="mb-6"
      />

      {/* Top stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard label="Total Users" value={stats.totals.users} icon={<Users className="h-5 w-5" />} color="blue" />
        <StatsCard label="Total Loads" value={stats.totals.loads} icon={<Package className="h-5 w-5" />} color="amber" />
        <StatsCard label="Total Bids" value={stats.totals.bids} icon={<TrendingUp className="h-5 w-5" />} color="violet" />
        <StatsCard label="Active Transporters" value={stats.totals.activeTransporters} icon={<Truck className="h-5 w-5" />} color="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Load status breakdown */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-brand-600" />
            Load Status Breakdown
          </h2>
          <div className="space-y-2.5">
            {Object.entries(stats.loadsByStatus || {}).map(([status, count]) => {
              const total = Object.values(stats.loadsByStatus || {}).reduce((a, b) => (a as number) + (b as number), 0) as number;
              const pct = total > 0 ? Math.round(((count as number) / total) * 100) : 0;
              return (
                <div key={status}>
                  <div className="flex items-center justify-between mb-1">
                    <LoadStatusBadge status={status as any} size="sm" />
                    <span className="text-xs font-semibold text-gray-700">{count as number}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-gray-100">
                    <div
                      className="h-1.5 rounded-full bg-brand-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top routes */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-brand-600" />
            Top Routes
          </h2>
          <div className="space-y-3">
            {(stats.topRoutes || []).map((route, i) => (
              <div key={i} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{route.route}</p>
                  <p className="text-xs text-gray-400">{route.count} loads · {formatCurrency(route.totalBudget)} total value</p>
                </div>
                <span className="text-xs font-bold text-brand-700 bg-brand-50 rounded-full px-2.5 py-1">
                  #{i + 1}
                </span>
              </div>
            ))}
            {(stats.topRoutes || []).length === 0 && (
              <p className="text-sm text-gray-400">No route data yet</p>
            )}
          </div>
        </div>

        {/* Users by role */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Users className="h-4 w-4 text-brand-600" />
            Users by Role
          </h2>
          <div className="space-y-3">
            {Object.entries(stats.usersByRole || {}).map(([role, count]) => (
              <div key={role} className="flex items-center gap-3">
                <div className={`h-2.5 w-2.5 rounded-full ${
                  role === 'SHIPPER' ? 'bg-blue-500' :
                  role === 'TRANSPORTER' ? 'bg-amber-500' : 'bg-violet-500'
                }`} />
                <span className="text-sm text-gray-700 flex-1 capitalize">{role.toLowerCase()}</span>
                <span className="text-sm font-bold text-gray-900">{count as number}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent loads */}
      <div className="mt-6">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Recent Loads</h2>
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/80">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Route</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Shipper</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Tonnage</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Budget</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Bids</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Posted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(stats.recentLoads || []).map((load: any) => (
                  <tr key={load.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {load.pickupCity} → {load.deliveryCity}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {load.shipper?.firstName} {load.shipper?.lastName}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{load.tonnage}t</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{formatCurrency(load.budget)}</td>
                    <td className="px-4 py-3 text-gray-600">{load._count?.bids ?? 0}</td>
                    <td className="px-4 py-3">
                      <LoadStatusBadge status={load.status} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{timeAgo(load.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(stats.recentLoads || []).length === 0 && (
              <div className="py-12 text-center text-sm text-gray-400">No loads yet</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
