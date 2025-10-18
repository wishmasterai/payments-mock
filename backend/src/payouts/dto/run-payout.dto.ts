import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class RunPayoutDto {
  @ApiProperty({ description: 'Merchant id (cuid)' })
  @IsString()
  merchantId!: string;
}
