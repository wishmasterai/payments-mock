import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentStatus } from '@prisma/client';

// Narrow projection used for selection logic
type Candidate = {
  id: string;
  status: PaymentStatus; // Changed from 'PROCESSED' | 'COMPLETED' to PaymentStatus
  payout_amt: number;
  avail_proc: number;
  avail_comp: number;
  paidAmount: number;
};

type PayoutItemDTO = { paymentId: string; amount: number };

@Injectable()
export class PayoutsService {
  constructor(private prisma: PrismaService) {}

  // Compute available balance based on status-specific "available" fields minus already paid
  private computeAvailableBalance(candidates: Candidate[]): number {
    return candidates.reduce((acc, p) => {
      let available = 0;
      if (p.status === 'PROCESSED') {
        available = p.avail_proc - p.paidAmount;
      } else if (p.status === 'COMPLETED') {
        available = p.avail_comp - p.paidAmount;
      }
      return acc + Math.max(0, available);
    }, 0);
  }

  // Deterministic selection policy: oldest-first until sum(available) <= total available
  private selectPayments(
    candidates: Candidate[],
    available: number,
  ): PayoutItemDTO[] {
    let sumAvailable = 0;
    const chosen: PayoutItemDTO[] = [];

    for (const p of candidates) {
      // What's available from this payment right now (considers D hold AND already paid amount)
      const totalAvail = p.status === 'PROCESSED' ? p.avail_proc : p.avail_comp;
      const availFromPayment = Math.max(0, totalAvail - p.paidAmount);

      // Skip if nothing left to pay
      if (availFromPayment <= 0) continue;

      // Check if we have enough balance to include this payment
      if (sumAvailable + availFromPayment <= available) {
        chosen.push({ paymentId: p.id, amount: availFromPayment });
        sumAvailable += availFromPayment;
      }
    }
    return chosen;
  }

  async runPayout(merchantId: string) {
    // Ensure merchant exists
    const merchant = await this.prisma.merchant.findUnique({
      where: { id: merchantId },
    });
    if (!merchant) throw new NotFoundException('Merchant not found');

    // Fetch candidate payments in deterministic order (oldest-first)
    const candidates: Candidate[] = (await this.prisma.payment.findMany({
      where: { merchantId, status: { in: ['PROCESSED', 'COMPLETED'] } },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      select: {
        id: true,
        status: true,
        payout_amt: true,
        avail_proc: true,
        avail_comp: true,
        paidAmount: true,
      },
    })) as any;

    const availableBefore = this.computeAvailableBalance(candidates);
    const items = this.selectPayments(candidates, availableBefore);
    const total = items.reduce((s, i) => s + i.amount, 0);

    // If nothing fits into available balance — exit gracefully
    if (items.length === 0) {
      return {
        payoutId: null,
        total: 0,
        items: [],
        availableBalanceBefore: availableBefore,
        availableBalanceAfter: availableBefore,
      };
    }

    // Atomic payout creation + update paidAmount for partial payouts
    try {
      return await this.prisma.$transaction(async (tx) => {
        // Create payout + items
        const payout = await tx.payout.create({
          data: {
            merchantId,
            total,
            items: { createMany: { data: items } },
          },
          select: { id: true },
        });

        // Update paidAmount for each payment (supports partial payouts)
        for (const item of items) {
          const payment = await tx.payment.findUnique({
            where: { id: item.paymentId },
            select: { paidAmount: true, payout_amt: true },
          });

          const newPaidAmount = payment.paidAmount + item.amount;

          // If fully paid (paidAmount >= payout_amt), mark as PAID
          const shouldMarkPaid = newPaidAmount >= payment.payout_amt;

          await tx.payment.update({
            where: { id: item.paymentId },
            data: {
              paidAmount: newPaidAmount,
              status: shouldMarkPaid ? 'PAID' : undefined,
              paidAt: shouldMarkPaid ? new Date() : undefined,
            },
          });
        }

        // Transfer payout amount to merchant balance
        await tx.merchant.update({
          where: { id: merchantId },
          data: { balance: { increment: total } },
        });

        // Recompute available after payout
        const remaining = (await tx.payment.findMany({
          where: { merchantId, status: { in: ['PROCESSED', 'COMPLETED'] } },
          select: {
            status: true,
            avail_proc: true,
            avail_comp: true,
            paidAmount: true,
          },
        })) as Candidate[];

        const availableAfter = this.computeAvailableBalance(remaining);

        return {
          payoutId: payout.id,
          total,
          items,
          availableBalanceBefore: availableBefore,
          availableBalanceAfter: availableAfter,
        };
      });
    } catch (e: any) {
      // If a competing transaction tries to pay the same payment, unique(paymentId) fires (P2002)
      // We return a safe "no-op" result; caller may retry later.
      return {
        payoutId: null,
        total: 0,
        items: [],
        availableBalanceBefore: availableBefore,
        availableBalanceAfter: availableBefore,
        note: 'Concurrent payout detected. No changes applied.',
      };
    }
  }

  async listByMerchant(merchantId: string) {
    // Basic listing for UI/inspection
    return this.prisma.payout.findMany({
      where: { merchantId },
      orderBy: { createdAt: 'desc' },
      include: { items: true },
    });
  }
}
