import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive, IsString } from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty({ description: 'Merchant id (cuid)' })
  @IsString()
  merchantId!: string;

  @ApiProperty({ description: 'Payment amount in cents', example: 101000 })
  @IsInt()
  @IsPositive()
  amount!: number;
}
