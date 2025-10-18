import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class UpsertConfigDto {
  @ApiProperty({ example: 10, description: 'Fixed fee A in cents' })
  @IsInt()
  @Min(0)
  A_fixed!: number;

  @ApiProperty({
    example: 200,
    description: 'Gateway fee B in basis points (1% = 100 bps)',
  })
  @IsInt()
  @Min(0)
  B_bps!: number;

  @ApiProperty({
    example: 500,
    description: 'Temporary hold D in basis points',
  })
  @IsInt()
  @Min(0)
  D_bps!: number;
}
