import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LoadStatus, Role, BidStatus, Prisma } from '@prisma/client';
import { CreateLoadDto } from './dto/create-load.dto';
import { FilterLoadsDto } from './dto/filter-loads.dto';

const LOAD_SELECT = {
  id: true,
  pickupCity: true,
  deliveryCity: true,
  tonnage: true,
  description: true,
  cargoType: true,
  budget: true,
  pickupDate: true,
  deliveryDeadline: true,
  status: true,
  assignedBidId: true,
  contactPhone: true,
  notes: true,
  createdAt: true,
  updatedAt: true,
  shipper: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
    },
  },
  _count: { select: { bids: true } },
} satisfies Prisma.LoadSelect;

@Injectable()
export class LoadsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(shipperId: string, dto: CreateLoadDto) {
    return this.prisma.load.create({
      data: {
        shipperId,
        pickupCity: dto.pickupCity,
        deliveryCity: dto.deliveryCity,
        tonnage: dto.tonnage,
        description: dto.description,
        cargoType: dto.cargoType || 'General Cargo',
        budget: dto.budget,
        pickupDate: new Date(dto.pickupDate),
        deliveryDeadline: new Date(dto.deliveryDeadline),
        contactPhone: dto.contactPhone,
        notes: dto.notes,
      },
      select: LOAD_SELECT,
    });
  }

  async findMany(filters: FilterLoadsDto) {
    const { pickupCity, deliveryCity, status, minBudget, maxBudget, fromDate, toDate, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;

    const where: Prisma.LoadWhereInput = {};

    if (pickupCity) where.pickupCity = { contains: pickupCity, mode: 'insensitive' };
    if (deliveryCity) where.deliveryCity = { contains: deliveryCity, mode: 'insensitive' };
    if (status) where.status = status;
    if (minBudget !== undefined || maxBudget !== undefined) {
      where.budget = {};
      if (minBudget !== undefined) where.budget.gte = minBudget;
      if (maxBudget !== undefined) where.budget.lte = maxBudget;
    }
    if (fromDate || toDate) {
      where.pickupDate = {};
      if (fromDate) (where.pickupDate as any).gte = new Date(fromDate);
      if (toDate) (where.pickupDate as any).lte = new Date(toDate);
    }

    const [loads, total] = await Promise.all([
      this.prisma.load.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: LOAD_SELECT,
      }),
      this.prisma.load.count({ where }),
    ]);

    return { loads, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findByShipper(shipperId: string, filters: FilterLoadsDto) {
    const { status, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;

    const where: Prisma.LoadWhereInput = { shipperId };
    if (status) where.status = status;

    const [loads, total] = await Promise.all([
      this.prisma.load.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: LOAD_SELECT,
      }),
      this.prisma.load.count({ where }),
    ]);

    return { loads, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findById(id: string) {
    return this.prisma.load.findUnique({
      where: { id },
      select: {
        ...LOAD_SELECT,
        bids: {
          select: {
            id: true,
            proposedPrice: true,
            proposedPickupDate: true,
            note: true,
            status: true,
            createdAt: true,
            transporter: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                transporterProfile: {
                  select: {
                    companyName: true,
                    vehicleType: true,
                    vehicleCapacity: true,
                    isVerified: true,
                    rating: true,
                    ratingCount: true,
                    totalDeliveries: true,
                  },
                },
              },
            },
          },
          orderBy: { proposedPrice: 'asc' },
        },
        statusHistory: {
          select: {
            id: true,
            fromStatus: true,
            toStatus: true,
            notes: true,
            createdAt: true,
            changedBy: {
              select: { id: true, firstName: true, lastName: true, role: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
  }

  /**
   * Role-scoped single-load view for GET /loads/:id (and the status-update
   * response). Transporters only ever see their own bid and never the shipper's
   * email/phone; shippers (owners) and admins see everything.
   */
  async findByIdScoped(id: string, callerId: string, callerRole: Role) {
    const isTransporter = callerRole === Role.TRANSPORTER;

    const load = await this.prisma.load.findUnique({
      where: { id },
      select: {
        id: true,
        pickupCity: true,
        deliveryCity: true,
        tonnage: true,
        description: true,
        cargoType: true,
        budget: true,
        pickupDate: true,
        deliveryDeadline: true,
        status: true,
        assignedBidId: true,
        contactPhone: true,
        notes: true,
        createdAt: true,
        updatedAt: true,
        // Shipper PII (email/phone) withheld from transporters
        shipper: {
          select: isTransporter
            ? { id: true, firstName: true, lastName: true }
            : { id: true, firstName: true, lastName: true, email: true, phone: true },
        },
        _count: { select: { bids: true } },
        // Transporters only see their own bid; shippers/admins see all bids
        bids: {
          where: isTransporter ? { transporterId: callerId } : {},
          select: {
            id: true,
            proposedPrice: true,
            proposedPickupDate: true,
            note: true,
            status: true,
            createdAt: true,
            transporterId: true,
            transporter: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                transporterProfile: {
                  select: {
                    companyName: true,
                    vehicleType: true,
                    vehicleCapacity: true,
                    isVerified: true,
                    rating: true,
                    ratingCount: true,
                    totalDeliveries: true,
                  },
                },
              },
            },
          },
          orderBy: { proposedPrice: 'asc' },
        },
        statusHistory: {
          select: {
            id: true,
            fromStatus: true,
            toStatus: true,
            notes: true,
            createdAt: true,
            changedBy: {
              select: { id: true, firstName: true, lastName: true, role: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!load) return null;

    // Withhold the shipper's pickup contact number from transporters until they
    // are the assigned transporter (their own bid has been accepted → load ASSIGNED).
    const isAssignedTransporter =
      load.assignedBidId !== null &&
      load.bids.some((b) => b.id === load.assignedBidId && b.status === BidStatus.ACCEPTED);
    const includeContactPhone = callerRole !== Role.TRANSPORTER || isAssignedTransporter;

    return {
      ...load,
      contactPhone: includeContactPhone ? load.contactPhone : null,
    };
  }

  /** The single ACCEPTED bid on a load, if any — used for ownership checks. */
  async findAssignedBid(loadId: string) {
    return this.prisma.bid.findFirst({
      where: { loadId, status: BidStatus.ACCEPTED },
      select: { id: true, transporterId: true, loadId: true },
    });
  }

  /**
   * Atomically accept a bid: re-read the load status inside the transaction and
   * only proceed if it is still OPEN/BIDDING. A concurrent accept that lands
   * first moves the load to ASSIGNED, so the loser's read fails the guard and
   * the whole transaction rolls back (TOCTOU-safe).
   */
  async acceptBidAtomic(loadId: string, bidId: string, shipperId: string) {
    return this.prisma.$transaction(async (tx) => {
      const load = await tx.load.findUnique({
        where: { id: loadId },
        select: { status: true },
      });
      if (!load || (load.status !== LoadStatus.OPEN && load.status !== LoadStatus.BIDDING)) {
        throw new ConflictException('This load has already been assigned to another transporter');
      }

      await tx.load.update({
        where: { id: loadId },
        data: { status: LoadStatus.ASSIGNED, assignedBidId: bidId },
      });

      await tx.bid.update({
        where: { id: bidId },
        data: { status: BidStatus.ACCEPTED },
      });

      // Reject all other pending bids on this load
      await tx.bid.updateMany({
        where: { loadId, id: { not: bidId }, status: BidStatus.PENDING },
        data: { status: BidStatus.REJECTED },
      });

      await tx.loadStatusHistory.create({
        data: {
          loadId,
          fromStatus: load.status,
          toStatus: LoadStatus.ASSIGNED,
          changedById: shipperId,
          notes: `Bid #${bidId} accepted`,
        },
      });
    });
  }

  async updateStatus(id: string, status: LoadStatus, assignedBidId?: string) {
    return this.prisma.load.update({
      where: { id },
      data: {
        status,
        ...(assignedBidId !== undefined && { assignedBidId }),
      },
    });
  }

  async addStatusHistory(data: {
    loadId: string;
    fromStatus: LoadStatus | null;
    toStatus: LoadStatus;
    changedById: string;
    notes?: string;
  }) {
    return this.prisma.loadStatusHistory.create({ data });
  }

  async getLoadStats() {
    const [byStatus, total, recentByRoute] = await Promise.all([
      this.prisma.load.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
      this.prisma.load.count(),
      this.prisma.load.groupBy({
        by: ['pickupCity', 'deliveryCity'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 5,
      }),
    ]);

    return {
      total,
      byStatus: Object.fromEntries(byStatus.map((s) => [s.status, s._count.status])),
      topRoutes: recentByRoute.map((r) => ({
        route: `${r.pickupCity} → ${r.deliveryCity}`,
        count: r._count.id,
      })),
    };
  }
}

/** Strongly-typed shape returned by the role-scoped single-load query. */
export type LoadWithScopedBids = NonNullable<
  Awaited<ReturnType<LoadsRepository['findByIdScoped']>>
>;
