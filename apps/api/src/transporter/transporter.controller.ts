import { Controller, Get, Post, Patch, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Role } from '@prisma/client';

import { TransporterService } from './transporter.service';
import { CreateTransporterProfileDto, AddVehicleDto } from './dto/create-profile.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('transporter')
@ApiBearerAuth('access-token')
@Controller('transporter')
export class TransporterController {
  constructor(private readonly transporterService: TransporterService) {}

  @Get('profile')
  @Roles(Role.TRANSPORTER)
  @ApiOperation({ summary: 'Get own transporter profile' })
  getProfile(@CurrentUser('id') userId: string) {
    return this.transporterService.getProfile(userId);
  }

  @Post('profile')
  @Roles(Role.TRANSPORTER)
  @ApiOperation({ summary: 'Create transporter profile' })
  createProfile(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateTransporterProfileDto,
  ) {
    return this.transporterService.createProfile(userId, dto);
  }

  @Patch('profile')
  @Roles(Role.TRANSPORTER)
  @ApiOperation({ summary: 'Update transporter profile' })
  updateProfile(
    @CurrentUser('id') userId: string,
    @Body() dto: Partial<CreateTransporterProfileDto>,
  ) {
    return this.transporterService.updateProfile(userId, dto);
  }

  @Post('vehicles')
  @Roles(Role.TRANSPORTER)
  @ApiOperation({ summary: 'Add a vehicle to profile' })
  addVehicle(
    @CurrentUser('id') userId: string,
    @Body() dto: AddVehicleDto,
  ) {
    return this.transporterService.addVehicle(userId, dto);
  }

  @Get('directory')
  @ApiOperation({ summary: 'Browse verified transporters' })
  getDirectory(@Query('page') page = 1, @Query('limit') limit = 20) {
    return this.transporterService.getVerifiedTransporters(+page, +limit);
  }
}
