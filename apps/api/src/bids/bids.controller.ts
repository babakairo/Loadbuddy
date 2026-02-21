import { Controller, Post, Get, Patch, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Role } from '@prisma/client';

import { BidsService } from './bids.service';
import { CreateBidDto } from './dto/create-bid.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('bids')
@ApiBearerAuth('access-token')
@Controller()
export class BidsController {
  constructor(private readonly bidsService: BidsService) {}

  // ── Transporter: Submit a bid ───────────────────────────────
  @Post('loads/:loadId/bids')
  @Roles(Role.TRANSPORTER)
  @ApiOperation({ summary: 'Submit a bid on a load (Transporter only)' })
  submitBid(
    @Param('loadId') loadId: string,
    @CurrentUser('id') transporterId: string,
    @Body() dto: CreateBidDto,
  ) {
    return this.bidsService.submitBid(loadId, transporterId, dto);
  }

  // ── Shipper/Admin: View bids on a load ──────────────────────
  @Get('loads/:loadId/bids')
  @Roles(Role.SHIPPER, Role.ADMIN)
  @ApiOperation({ summary: 'Get all bids on a load (Shipper/Admin only)' })
  getLoadBids(@Param('loadId') loadId: string) {
    return this.bidsService.getLoadBids(loadId);
  }

  // ── Transporter: My bids ────────────────────────────────────
  @Get('bids/my')
  @Roles(Role.TRANSPORTER)
  @ApiOperation({ summary: 'Get transporter bid history' })
  getMyBids(
    @CurrentUser('id') transporterId: string,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.bidsService.getTransporterBids(transporterId, +page, +limit);
  }

  // ── Transporter: Withdraw bid ───────────────────────────────
  @Patch('bids/:bidId/withdraw')
  @Roles(Role.TRANSPORTER)
  @ApiOperation({ summary: 'Withdraw a pending bid' })
  withdrawBid(
    @Param('bidId') bidId: string,
    @CurrentUser('id') transporterId: string,
  ) {
    return this.bidsService.withdrawBid(bidId, transporterId);
  }
}
