import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ConfigService } from './config.service';
import { UpsertConfigDto } from './dto/upsert-config.dto';

@ApiTags('config')
@Controller('config')
export class ConfigController {
  constructor(private readonly service: ConfigService) {}

  @Get()
  @ApiOperation({ summary: 'Get current fees config (A, B, D)' })
  @ApiResponse({
    status: 200,
    description: 'Returns the single config row (id=1)',
  })
  getConfig() {
    // Return current system config
    return this.service.get();
  }

  @Post()
  @ApiOperation({ summary: 'Create/update fees config (A, B, D)' })
  @ApiResponse({ status: 201, description: 'Config upserted (id=1)' })
  setConfig(@Body() dto: UpsertConfigDto) {
    // Upsert A/B/D values (config id is fixed to 1)
    return this.service.upsert(dto.A_fixed, dto.B_bps, dto.D_bps);
  }
}
