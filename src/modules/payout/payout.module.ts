import { Module, forwardRef } from '@nestjs/common';
import { PayoutController } from './payout.controller';
import { BookingModule } from '../booking/booking.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PayoutMapperProfile } from './payout.mapper';
import { PayoutService } from './payout.service';
import { Payout } from './entities/payout.entity';
import { TransactionViewRepository } from 'src/repositories/transaction-view.repository';
import { TransactionView } from './entities/transaction-view.entity';
import { RefundModule } from '../refund/refund.module';
import { PayoutRepository } from 'src/repositories/payout.repository';
import { InvoiceModule } from '../invoice/invoice.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Payout, TransactionView]),
    // forwardRef(() => BookingModule),
    // forwardRef(() => UserModule),
    RefundModule,
    BookingModule,
    InvoiceModule,
  ],
  providers: [
    PayoutMapperProfile,
    { provide: 'PayoutServiceInterface', useClass: PayoutService },
    PayoutRepository,
    TransactionViewRepository,
  ],
  exports: [{ provide: 'PayoutServiceInterface', useClass: PayoutService }],

  controllers: [PayoutController],
})
export class PayoutModule {}
