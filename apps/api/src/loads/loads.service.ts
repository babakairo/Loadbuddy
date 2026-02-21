import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { LoadStatus, BidStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LoadsRepository } from './loads.repository';
import { CreateLoadDto } from './dto/create-load.dto';
import { FilterLoadsDto } from './dto/filter-loads.dto';

// ── Valid state transitions (enforced at service layer) ─────────
const VALID_TRANSITIONS: Partial<Record<LoadStatus, LoadStatus[]>> = {
  [LoadStatus.OPEN]: [LoadStatus.BIDDING, LoadStatus.CANCELLED],
  [LoadStatus.BIDDING]: [LoadStatus.ASSIGNED, LoadStatus.CANCELLED],
  [LoadStatus.ASSIGNED]: [LoadStatus.IN_TRANSIT, LoadStatus.CANCELLED],
  [LoadStatus.IN_TRANSIT]: [LoadStatus.DELIVERED],
  [LoadStatus.DELIVERED]: [],
  [LoadStatus.CANCELLED]: [],
};

@Injectable()
export class LoadsService {
  constructor(
    private readonly loadsRepo: LoadsRepository,
    private readonly prisma: PrismaService,
  ) {}

  async createLoad(shipperId: string, dto: CreateLoadDto) {
    const pickupDate = new Date(dto.pickupDate);
    const deadline = new Date(dto.deliveryDeadline);

    if (pickupDate < new Date()) {
      throw new BadRequestException('Pickup date cannot be in the past');
    }
    if (deadline <= pickupDate) {
      throw new BadRequestException('Delivery deadline must be after pickup date');
    }

    const load = await this.loadsRepo.create(shipperId, dto);

    await this.loadsRepo.addStatusHistory({
      loadId: load.id,
      fromStatus: null,
      toStatus: LoadStatus.OPEN,
      changedById: shipperId,
      notes: 'Load created',
    });

    return load;
  }

  async getAvailableLoads(filters: FilterLoadsDto) {
    // Transporters see OPEN and BIDDING loads
    const openFilters = {
      ...filters,
      // Don't override if status is explicitly passed
    };
    return this.loadsRepo.findMany(openFilters);
  }

  async getShipperLoads(shipperId: string, filters: FilterLoadsDto) {
    return this.loadsRepo.findByShipper(shipperId, filters);
  }

  async getLoadById(id: string, requesterId?: string) {
    const load = await this.loadsRepo.findById(id);
    if (!load) throw new NotFoundException(`Load #${id} not found`);
    return load;
  }

  async acceptBid(loadId: string, bidId: string, shipperId: string) {
    const load = await this.loadsRepo.findById(loadId);

    if (!load) throw new NotFoundException('Load not found');
    if (load.shipper.id !== shipperId) throw new ForbiddenException('Only the load owner can accept bids');
    if (load.status !== LoadStatus.BIDDING && load.status !== LoadStatus.OPEN) {
      throw new BadRequestException(`Cannot accept bids on a load with status: ${load.status}`);
    }

    const bid = await this.prisma.bid.findUnique({ where: { id: bidId } });
    if (!bid || bid.loadId !== loadId) throw new NotFoundException('Bid not found');
    if (bid.status !== BidStatus.PENDING) throw new BadRequestException('This bid is no longer pending');

    // Atomic transaction: accept bid, reject others, update load
    await this.prisma.$transaction(async (tx) => {
      // Accept the selected bid
      await tx.bid.update({
        where: { id: bidId },
        data: { status: BidStatus.ACCEPTED },
      });

      // Reject all other PENDING bids
      await tx.bid.updateMany({
        where: { loadId, id: { not: bidId }, status: BidStatus.PENDING },
        data: { status: BidStatus.REJECTED },
      });

      // Update load status
      await tx.load.update({
        where: { id: loadId },
        data: { status: LoadStatus.ASSIGNED, assignedBidId: bidId },
      });

      // Record history
      await tx.loadStatusHistory.create({
        data: {
          loadId,
          fromStatus: load.status as LoadStatus,
          toStatus: LoadStatus.ASSIGNED,
          changedById: shipperId,
          notes: `Bid #${bidId} accepted`,
        },
      });
    });

    return this.loadsRepo.findById(loadId);
  }

  async updateLoadStatus(loadId: string, newStatus: LoadStatus, userId: string, notes?: string) {
    const load = await this.loadsRepo.findById(loadId);
    if (!load) throw new NotFoundException('Load not found');

    const currentStatus = load.status as LoadStatus;
    const allowedNext = VALID_TRANSITIONS[currentStatus] || [];

    if (!allowedNext.includes(newStatus)) {
      throw new BadRequestException(
        `Cannot transition from ${currentStatus} to ${newStatus}. Allowed: [${allowedNext.join(', ')}]`,
      );
    }

    await this.loadsRepo.updateStatus(loadId, newStatus);
    await this.loadsRepo.addStatusHistory({
      loadId,
      fromStatus: currentStatus,
      toStatus: newStatus,
      changedById: userId,
      notes,
    });

    return this.loadsRepo.findById(loadId);
  }

  async cancelLoad(loadId: string, shipperId: string) {
    const load = await this.loadsRepo.findById(loadId);
    if (!load) throw new NotFoundException('Load not found');
    if (load.shipper.id !== shipperId) throw new ForbiddenException('Only the load owner can cancel');
    if (load.status === LoadStatus.IN_TRANSIT || load.status === LoadStatus.DELIVERED) {
      throw new BadRequestException(`Cannot cancel a load that is ${load.status}`);
    }
    if (load.status === LoadStatus.CANCELLED) {
      throw new BadRequestException('Load is already cancelled');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.load.update({
        where: { id: loadId },
        data: { status: LoadStatus.CANCELLED },
      });

      // Withdraw any pending/accepted bids
      await tx.bid.updateMany({
        where: { loadId, status: { in: [BidStatus.PENDING, BidStatus.ACCEPTED] } },
        data: { status: BidStatus.REJECTED },
      });

      await tx.loadStatusHistory.create({
        data: {
          loadId,
          fromStatus: load.status as LoadStatus,
          toStatus: LoadStatus.CANCELLED,
          changedById: shipperId,
          notes: 'Cancelled by shipper',
        },
      });
    });

    return { message: 'Load cancelled successfully' };
  }

  async getStats() {
    return this.loadsRepo.getLoadStats();
  }
}
