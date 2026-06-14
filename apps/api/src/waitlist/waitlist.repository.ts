import { Injectable, ConflictException } from '@nestjs/common';
import { Prisma, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWaitlistDto } from './dto/create-waitlist.dto';

@Injectable()
export class WaitlistRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateWaitlistDto) {
    try {
      return await this.prisma.waitlistEntry.create({
        data: {
          firstName: dto.firstName,
          lastName: dto.lastName,
          whatsapp: dto.whatsapp,
          city: dto.city,
          role: dto.role,
          businessType: dto.businessType,
          vehicleCount: dto.vehicleCount,
          primaryRoute: dto.primaryRoute,
        },
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException('This WhatsApp number is already on the waitlist');
      }
      throw err;
    }
  }

  async findAll(filters?: { role?: Role; city?: string }) {
    return this.prisma.waitlistEntry.findMany({
      where: { role: filters?.role, city: filters?.city },
      orderBy: { createdAt: 'desc' },
    });
  }

  async count(): Promise<number> {
    return this.prisma.waitlistEntry.count();
  }

  /** Link a waitlist lead to the user once they register (idempotent). */
  async markConverted(whatsapp: string, userId: string) {
    return this.prisma.waitlistEntry.updateMany({
      where: { whatsapp, convertedAt: null },
      data: { convertedAt: new Date(), convertedUserId: userId },
    });
  }
}
