import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, PaymentStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { computeFees } from '../shared/fees/fees';

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}

  async create(merchantId: string, amount: number) {
    // Fetch config (A,B,D) and merchant (C) to compute cached fee fields
    const [cfg, merchant] = await Promise.all([
      this.prisma.config.findUnique({ where: { id: 1 } }),
      this.prisma.merchant.findUnique({ where: { id: merchantId } }),
    ]);
    if (!cfg) throw new NotFoundException('Config not found');
    if (!merchant) throw new NotFoundException('Merchant not found');
    if (amount <= 0) throw new BadRequestException('Amount must be > 0');

    const fees = computeFees({
      S: amount,
      A: cfg.A_fixed,
      B_bps: cfg.B_bps,
      C_bps: merchant.C_bps,
      D_bps: cfg.D_bps,
    });

    // Persist payment with cached math for determinism and cheap reads
    return this.prisma.payment.create({
      data: {
        merchantId,
        amount,
        status: 'ACCEPTED',
        a_fixed: cfg.A_fixed,
        b_fee: fees.feeB,
        c_fee: fees.feeC,
        d_hold: fees.feeD,
        payout_amt: fees.payoutAmount,
        avail_proc: fees.availableProcessed,
        avail_comp: fees.availableCompleted,
      },
    });
  }

  async toProcessed(ids: string[]) {
    // Only ACCEPTED -> PROCESSED
    const r = await this.prisma.payment.updateMany({
      where: { id: { in: ids }, status: 'ACCEPTED' },
      data: { status: 'PROCESSED' },
    });
    // We return requested IDs optimistically; for stricter reporting, fetch actually updated IDs
    return { updatedCount: r.count };
  }

  async toCompleted(ids: string[]) {
    // Only PROCESSED -> COMPLETED
    const r = await this.prisma.payment.updateMany({
      where: { id: { in: ids }, status: 'PROCESSED' },
      data: { status: 'COMPLETED' },
    });
    return { updatedCount: r.count };
  }

  async list(merchantId?: string, status?: PaymentStatus) {
    // Simple list with optional filters for UI/debug
    const where: Prisma.PaymentWhereInput = {};
    if (merchantId) where.merchantId = merchantId;
    if (status) where.status = status;
    return this.prisma.payment.findMany({
      where,
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
  }
}
