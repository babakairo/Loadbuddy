import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransporterProfileDto, AddVehicleDto } from './dto/create-profile.dto';

@Injectable()
export class TransporterService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string) {
    const profile = await this.prisma.transporterProfile.findUnique({
      where: { userId },
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, email: true, phone: true },
        },
        vehicles: true,
      },
    });

    if (!profile) throw new NotFoundException('Transporter profile not found. Please complete your profile.');
    return profile;
  }

  async createProfile(userId: string, dto: CreateTransporterProfileDto) {
    const existing = await this.prisma.transporterProfile.findUnique({ where: { userId } });
    if (existing) throw new ConflictException('Profile already exists. Use PATCH to update.');

    return this.prisma.transporterProfile.create({
      data: {
        userId,
        companyName: dto.companyName,
        vehicleType: dto.vehicleType,
        vehicleCapacity: dto.vehicleCapacity,
        licenseNumber: dto.licenseNumber,
        bio: dto.bio,
      },
      include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
    });
  }

  async updateProfile(userId: string, dto: Partial<CreateTransporterProfileDto>) {
    return this.prisma.transporterProfile.update({
      where: { userId },
      data: dto,
    });
  }

  async addVehicle(userId: string, dto: AddVehicleDto) {
    const profile = await this.prisma.transporterProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Complete your profile before adding vehicles');

    const existing = await this.prisma.vehicle.findUnique({ where: { plateNumber: dto.plateNumber } });
    if (existing) throw new ConflictException('A vehicle with this plate number already exists');

    return this.prisma.vehicle.create({
      data: {
        transporterProfileId: profile.id,
        make: dto.make,
        model: dto.model,
        year: dto.year,
        plateNumber: dto.plateNumber,
        vehicleType: dto.vehicleType,
        capacityTons: dto.capacityTons,
      },
    });
  }

  async getVerifiedTransporters(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [transporters, total] = await Promise.all([
      this.prisma.transporterProfile.findMany({
        where: { isVerified: true },
        skip,
        take: limit,
        orderBy: { rating: 'desc' },
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
          vehicles: { where: { isActive: true } },
        },
      }),
      this.prisma.transporterProfile.count({ where: { isVerified: true } }),
    ]);
    return { transporters, total };
  }
}
