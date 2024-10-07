import { Module } from '@nestjs/common';
import { InvoiceController } from './invoice.controller';
import { BookingModule } from '../booking/booking.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InvoiceMapperProfile } from './invoice.mapper';
import { InvoiceService } from './invoice.service';
import { Invoice } from './entities/invoice.entity';
import { RefundModule } from '../refund/refund.module';
import { InvoiceItem } from './entities/invoice-item.entity';
import { InvoiceRepository } from 'src/repositories/invoice.repository';
import { PdfModule } from '../pdf/pdf.module';
import { CompanyModule } from '../company/company.module';
import { TrainingModule } from '../training/training.module';
import { ExperienceModule } from '../experience/experience.module';
import { UserModule } from '../user/user.module';
import { ProducerModule } from 'src/providers/queue/producer/producer.module';
import { AppConfigModule } from 'src/config/app/config.module';
import { SchedularModule } from '../schedular/schedular.module';
import { ReportViewRepository } from 'src/repositories/report-view.repository';
import { ReportView } from './entities/report-view.entity';

@Module({
  imports: [
    AppConfigModule,
    TypeOrmModule.forFeature([Invoice, InvoiceItem, ReportView]),
    RefundModule,
    BookingModule,
    PdfModule,
    UserModule,
    CompanyModule,
    TrainingModule,
    ProducerModule,
    ExperienceModule,
    SchedularModule,
  ],
  providers: [
    InvoiceMapperProfile,
    { provide: 'InvoiceServiceInterface', useClass: InvoiceService },
    InvoiceRepository,
    ReportViewRepository,
  ],
  exports: [{ provide: 'InvoiceServiceInterface', useClass: InvoiceService }],

  controllers: [InvoiceController],
})
export class InvoiceModule {}
