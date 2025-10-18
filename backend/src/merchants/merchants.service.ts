import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MerchantsService {
  constructor(private prisma: PrismaService) {}

  // Create a merchant with its own aggregator fee C (in bps)
  create(name: string, C_bps: number) {
    return this.prisma.merchant.create({ data: { name, C_bps } });
  }

  // Fetch merchant by id or throw 404
  async findById(id: string) {
    const m = await this.prisma.merchant.findUnique({ where: { id } });
    if (!m) throw new NotFoundException('Merchant not found');
    return m;
  }

  // List all merchants for UI/debugging
  list() {
    return this.prisma.merchant.findMany({ orderBy: { createdAt: 'asc' } });
  }
}
