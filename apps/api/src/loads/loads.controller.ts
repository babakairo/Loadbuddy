import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { Role } from '@prisma/client';

import { LoadsService } from './loads.service';
import { CreateLoadDto } from './dto/create-load.dto';
import { FilterLoadsDto } from './dto/filter-loads.dto';
import { UpdateLoadStatusDto } from './dto/update-load-status.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('loads')
@ApiBearerAuth('access-token')
@Controller('loads')
export class LoadsController {
  constructor(private readonly loadsService: LoadsService) {}

  // ── Shipper: Create load ────────────────────────────────────
  @Post()
  @Roles(Role.SHIPPER)
  @ApiOperation({ summary: 'Post a new load (Shipper only)' })
  createLoad(
    @CurrentUser('id') shipperId: string,
    @Body() dto: CreateLoadDto,
  ) {
    return this.loadsService.createLoad(shipperId, dto);
  }

  // ── Transporter: Browse available loads ────────────────────
  @Get()
  @ApiOperation({ summary: 'Get available loads with filters' })
  getLoads(@Query() filters: FilterLoadsDto) {
    return this.loadsService.getAvailableLoads(filters);
  }

  // ── Shipper: My loads ───────────────────────────────────────
  @Get('my')
  @Roles(Role.SHIPPER)
  @ApiOperation({ summary: 'Get current shipper loads' })
  getMyLoads(
    @CurrentUser('id') shipperId: string,
    @Query() filters: FilterLoadsDto,
  ) {
    return this.loadsService.getShipperLoads(shipperId, filters);
  }

  // ── Load stats (Admin) ──────────────────────────────────────
  @Get('stats')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get load statistics (Admin only)' })
  getStats() {
    return this.loadsService.getStats();
  }

  // ── Get single load ─────────────────────────────────────────
  @Get(':id')
  @ApiOperation({ summary: 'Get load details with bids' })
  @ApiParam({ name: 'id', description: 'Load ID' })
  getLoad(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: Role,
  ) {
    return this.loadsService.getLoadById(id, userId, role);
  }

  // ── Shipper: Accept a bid ───────────────────────────────────
  @Patch(':id/accept-bid/:bidId')
  @Roles(Role.SHIPPER)
  @ApiOperation({ summary: 'Accept a bid on a load (Shipper only)' })
  acceptBid(
    @Param('id') loadId: string,
    @Param('bidId') bidId: string,
    @CurrentUser('id') shipperId: string,
  ) {
    return this.loadsService.acceptBid(loadId, bidId, shipperId);
  }

  // ── Transporter: Update load status ────────────────────────
  @Patch(':id/status')
  @Roles(Role.TRANSPORTER, Role.ADMIN)
  @ApiOperation({ summary: 'Update load status (Transporter/Admin)' })
  updateStatus(
    @Param('id') loadId: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: Role,
    @Body() dto: UpdateLoadStatusDto,
  ) {
    return this.loadsService.updateLoadStatus(loadId, dto.status, userId, role, dto.notes);
  }

  // ── Shipper: Cancel load ────────────────────────────────────
  @Delete(':id')
  @Roles(Role.SHIPPER)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel a load (Shipper only)' })
  cancelLoad(
    @Param('id') loadId: string,
    @CurrentUser('id') shipperId: string,
  ) {
    return this.loadsService.cancelLoad(loadId, shipperId);
  }
}
