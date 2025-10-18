import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { MerchantsService } from './merchants.service';
import { CreateMerchantDto } from './dto/create-merchant.dto';

@ApiTags('merchants')
@Controller('merchants')
export class MerchantsController {
  constructor(private readonly service: MerchantsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new merchant' })
  @ApiResponse({ status: 201, description: 'Merchant created' })
  create(@Body() dto: CreateMerchantDto) {
    // Create merchant with its own C_bps commission
    return this.service.create(dto.name, dto.C_bps);
  }

  @Get()
  @ApiOperation({ summary: 'List all merchants' })
  @ApiResponse({ status: 200, description: 'Returns all merchants' })
  list() {
    // Return all merchants for UI/debug
    return this.service.list();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get merchant by id' })
  @ApiResponse({ status: 200, description: 'Returns a single merchant' })
  getOne(@Param('id') id: string) {
    // Find merchant or throw 404
    return this.service.findById(id);
  }
}
