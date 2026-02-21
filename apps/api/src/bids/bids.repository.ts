import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BidStatus } from '@prisma/client';
import { CreateBidDto } from './dto/create-bid.dto';

@Injectable()
export class BidsRepository {
  constructor(private readonly prisma: PrismaService) {}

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
