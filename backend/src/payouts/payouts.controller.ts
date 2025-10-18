import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PayoutsService } from './payouts.service';
import { RunPayoutDto } from './dto/run-payout.dto';

@ApiTags('payouts')
@Controller('payouts')
export class PayoutsController {
  constructor(private readonly service: PayoutsService) {}

  @Post('run')
  @ApiOperation({ summary: 'Run deterministic payout for a merchant' })
  @ApiResponse({
    status: 201,
    description: 'Payout created or no-op if balance insufficient',
  })
  run(@Body() dto: RunPayoutDto) {
    // Execute payout selection and commit within a single transaction
    return this.service.runPayout(dto.merchantId);
  }

  @Get()
  @ApiOperation({ summary: 'List payouts by merchant id' })
  @ApiResponse({ status: 200 })
  list(@Query('merchantId') merchantId: string) {
    // Basic history endpoint for UI/debugging
    return this.service.listByMerchant(merchantId);
  }
}
