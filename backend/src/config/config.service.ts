import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ConfigService {
  constructor(private prisma: PrismaService) {}

  // Always fetch a single config by id=1
  get() {
    return this.prisma.config.findUnique({ where: { id: 1 } });
  }

  // Upsert system-wide A/B/D config
  upsert(A_fixed: number, B_bps: number, D_bps: number) {
    return this.prisma.config.upsert({
      where: { id: 1 },
      update: { A_fixed, B_bps, D_bps },
      create: { id: 1, A_fixed, B_bps, D_bps },
    });
  }
}
