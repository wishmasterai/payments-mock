import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PaymentConfigModule } from './config/config.module';
import { PrismaModule } from './prisma/prisma.module';
import { MerchantsModule } from './merchants/merchants.module';
import { PaymentsModule } from './payments/payments.module';
import { PayoutsModule } from './payouts/payouts.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    PaymentConfigModule,
    MerchantsModule,
    PaymentsModule,
    PayoutsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
