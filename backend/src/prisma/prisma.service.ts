import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  // Connect Prisma on module init for predictable lifecycle.
  async onModuleInit() {
    await this.$connect();
  }

  // Graceful shutdown hook for Nest.
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
