import { Injectable, NotFoundException } from '@nestjs/common';
import { UserStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UsersRepository } from '../users/users.repository';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usersRepo: UsersRepository,
  ) {}

  async getDashboardStats() {
    const [
      totalUsers,
      totalLoads,
      totalBids,
      activeTransporters,
      loadsByStatus,
      revenueByRoute,
      recentLoads,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.load.count(),
      this.prisma.bid.count(),
      this.prisma.transporterProfile.count({ where: { isVerified: true } }),
      this.prisma.load.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
      this.prisma.load.groupBy({
        by: ['pickupCity', 'deliveryCity'],
        _count: { id: true },
        _sum: { budget: true },
        orderBy: { _count: { id: 'desc' } },
        take: 5,
      }),
      this.prisma.load.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          pickupCity: true,
          deliveryCity: true,
          tonnage: true,
          budget: true,
          status: true,
          createdAt: true,
          shipper: { select: { firstName: true, lastName: true } },
          _count: { select: { bids: true } },
        },
      }),
    ]);

    const usersByRole = await this.prisma.user.groupBy({
      by: ['role'],
      _count: { role: true },
    });

    return {
      totals: {
        users: totalUsers,
        loads: totalLoads,
        bids: totalBids,
        activeTransporters,
      },
      usersByRole: Object.fromEntries(usersByRole.map((u) => [u.role, u._count.role])),
      loadsByStatus: Object.fromEntries(loadsByStatus.map((l) => [l.status, l._count.status])),
      topRoutes: revenueByRoute.map((r) => ({
        route: `${r.pickupCity} → ${r.deliveryCity}`,
        count: r._count.id,
        totalBudget: r._sum.budget || 0,
      })),
      recentLoads,
    };
  }

  async getAllUsers(params: { role?: string; status?: UserStatus; page?: number; limit?: number }) {
    return this.usersRepo.findAll(params);
  }

  async getUserById(userId: string) {
    const user = await this.usersRepo.findById(userId);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateUserStatus(userId: string, status: UserStatus) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    return this.usersRepo.updateStatus(userId, status);
  }

  async verifyTransporter(transporterProfileId: string) {
    const profile = await this.prisma.transporterProfile.findUnique({
      where: { id: transporterProfileId },
    });
    if (!profile) throw new NotFoundException('Transporter profile not found');

    return this.prisma.transporterProfile.update({
      where: { id: transporterProfileId },
      data: { isVerified: true },
    });
  }

  async getAllLoads(page = 1, limit = 20, status?: string) {
    const skip = (page - 1) * limit;
    const where: any = {};
    if (status) where.status = status;

    const [loads, total] = await Promise.all([
      this.prisma.load.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          shipper: { select: { id: true, firstName: true, lastName: true, email: true } },
          _count: { select: { bids: true } },
        },
      }),
      this.prisma.load.count({ where }),
    ]);

    return { loads, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
}
