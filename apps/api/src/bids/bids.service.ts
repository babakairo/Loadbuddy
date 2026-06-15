import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { LoadStatus, BidStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BidsRepository } from './bids.repository';
import { CreateBidDto } from './dto/create-bid.dto';

@Injectable()
export class BidsService {
  constructor(
    private readonly bidsRepo: BidsRepository,
    private readonly prisma: PrismaService,
  ) {}

  async submitBid(loadId: string, transporterId: string, dto: CreateBidDto) {
    // Friendly pre-checks for the common (non-concurrent) case.
    const load = await this.prisma.load.findUnique({
      where: { id: loadId },
      select: { id: true, status: true, shipperId: true },
    });

    if (!load) throw new NotFoundException('Load not found');

    if (load.status !== LoadStatus.OPEN && load.status !== LoadStatus.BIDDING) {
      throw new BadRequestException(`Cannot bid on a load with status: ${load.status}`);
    }

    // Transporter can't bid on their own load (if they were also a shipper)
    if (load.shipperId === transporterId) {
      throw new ForbiddenException('You cannot bid on your own load');
    }

    const alreadyBid = await this.bidsRepo.existsByTransporterAndLoad(transporterId, loadId);
    if (alreadyBid) {
      throw new ConflictException('You have already submitted a bid on this load. Withdraw it first.');
    }

    // Atomic insert + first-bid OPEN→BIDDING flip (guards against the TOCTOU race).
    return this.bidsRepo.placeBidAtomic(loadId, transporterId, dto);
  }

  async getLoadBids(loadId: string) {
    const load = await this.prisma.load.findUnique({
      where: { id: loadId },
      select: { id: true },
    });
    if (!load) throw new NotFoundException('Load not found');

    return this.bidsRepo.findByLoad(loadId);
  }

  async getTransporterBids(transporterId: string, page: number, limit: number) {
    return this.bidsRepo.findByTransporter(transporterId, page, limit);
  }

  async withdrawBid(bidId: string, transporterId: string) {
    const bid = await this.bidsRepo.findById(bidId);
    if (!bid) throw new NotFoundException('Bid not found');
    if (bid.transporterId !== transporterId) throw new ForbiddenException('Not your bid');
    if (bid.status !== BidStatus.PENDING) {
      throw new BadRequestException('Can only withdraw pending bids');
    }

    return this.bidsRepo.withdrawBid(bidId, transporterId);
  }
}
