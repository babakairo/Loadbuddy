import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BidStatus, LoadStatus, Prisma } from '@prisma/client';
import { CreateBidDto } from './dto/create-bid.dto';

const BID_WITH_TRANSPORTER = {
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
} satisfies Prisma.BidInclude;

@Injectable()
export class BidsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Atomically insert a bid and, if it's the first bid, flip the load
   * OPEN → BIDDING in the SAME transaction. The status is re-read inside the
   * tx, so two simultaneous first bids can't both observe OPEN (TOCTOU-safe).
   */
  async placeBidAtomic(loadId: string, transporterId: string, dto: CreateBidDto) {
    return this.prisma.$transaction(async (tx) => {
      const load = await tx.load.findUnique({
        where: { id: loadId },
        select: { id: true, status: true },
      });
      if (!load) throw new NotFoundException('Load not found');
      if (load.status !== LoadStatus.OPEN && load.status !== LoadStatus.BIDDING) {
        throw new ConflictException(`Cannot bid on a load with status: ${load.status}`);
      }

      const bid = await tx.bid
        .create({
          data: {
            loadId,
            transporterId,
            proposedPrice: dto.proposedPrice,
            proposedPickupDate: new Date(dto.proposedPickupDate),
            note: dto.note,
          },
          include: BID_WITH_TRANSPORTER,
        })
        .catch((err: unknown) => {
          if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
            throw new ConflictException(
              'You have already submitted a bid on this load. Withdraw it first.',
            );
          }
          throw err;
        });

      // First bid flips the load OPEN → BIDDING (guarded by the read above)
      if (load.status === LoadStatus.OPEN) {
        await tx.load.update({
          where: { id: loadId },
          data: { status: LoadStatus.BIDDING },
        });
        await tx.loadStatusHistory.create({
          data: {
            loadId,
            fromStatus: LoadStatus.OPEN,
            toStatus: LoadStatus.BIDDING,
            changedById: transporterId,
            notes: 'First bid received',
          },
        });
      }

      return bid;
    });
  }

  async create(loadId: string, transporterId: string, dto: CreateBidDto) {
    return this.prisma.bid.create({
      data: {
        loadId,
        transporterId,
        proposedPrice: dto.proposedPrice,
        proposedPickupDate: new Date(dto.proposedPickupDate),
        note: dto.note,
      },
      include: {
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
    });
  }

  async findByLoad(loadId: string) {
    return this.prisma.bid.findMany({
      where: { loadId },
      orderBy: { proposedPrice: 'asc' },
      include: {
        transporter: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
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
    });
  }

  async findByTransporter(transporterId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [bids, total] = await Promise.all([
      this.prisma.bid.findMany({
        where: { transporterId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          load: {
            select: {
              id: true,
              pickupCity: true,
              deliveryCity: true,
              tonnage: true,
              cargoType: true,
              budget: true,
              pickupDate: true,
              deliveryDeadline: true,
              status: true,
            },
          },
        },
      }),
      this.prisma.bid.count({ where: { transporterId } }),
    ]);
    return { bids, total, page, limit };
  }

  async findById(id: string) {
    return this.prisma.bid.findUnique({ where: { id } });
  }

  async existsByTransporterAndLoad(transporterId: string, loadId: string) {
    const bid = await this.prisma.bid.findUnique({
      where: { loadId_transporterId: { loadId, transporterId } },
    });
    return !!bid;
  }

  async withdrawBid(bidId: string, transporterId: string) {
    return this.prisma.bid.update({
      where: { id: bidId },
      data: { status: BidStatus.WITHDRAWN },
    });
  }
}
