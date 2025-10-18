import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PaymentStatus } from '@prisma/client';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { BulkIdsDto } from './dto/bulk-ids.dto';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly service: PaymentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create payment (caches fee math)' })
  @ApiResponse({ status: 201 })
  create(@Body() dto: CreatePaymentDto) {
    // Create a payment and cache all fee-related fields at creation time
    return this.service.create(dto.merchantId, dto.amount);
  }

  @Post('processed')
  @ApiOperation({ summary: 'Bulk: ACCEPTED -> PROCESSED' })
  @ApiResponse({ status: 200 })
  toProcessed(@Body() dto: BulkIdsDto) {
    return this.service.toProcessed(dto.ids);
  }

  @Post('completed')
  @ApiOperation({ summary: 'Bulk: PROCESSED -> COMPLETED' })
  @ApiResponse({ status: 200 })
  toCompleted(@Body() dto: BulkIdsDto) {
    return this.service.toCompleted(dto.ids);
  }

  @Get()
  @ApiOperation({ summary: 'List payments (optional filters)' })
  @ApiQuery({ name: 'merchantId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: PaymentStatus })
  @ApiResponse({ status: 200 })
  list(
    @Query('merchantId') merchantId?: string,
    @Query('status') status?: PaymentStatus,
  ) {
    return this.service.list(merchantId, status);
  }
}
