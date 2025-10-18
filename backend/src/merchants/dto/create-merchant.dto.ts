import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, Min, MaxLength } from 'class-validator';

export class CreateMerchantDto {
  @ApiProperty({
    example: 'Shop Alpha',
    description: 'Human-readable merchant name',
  })
  @IsString()
  @MaxLength(120)
  name!: string;

  @ApiProperty({
    example: 150,
    description: 'Aggregator fee C in basis points (1% = 100 bps)',
  })
  @IsInt()
  @Min(0)
  C_bps!: number;
}
