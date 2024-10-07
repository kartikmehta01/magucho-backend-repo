import { Module } from '@nestjs/common';
import { CertificateController } from './certificate.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CertificateService } from './certificate.service';
import { Certificate } from './entities/certificate.entity';
import { CertificateRepository } from 'src/repositories/certificate.repository';
import { BookingModule } from '../booking/booking.module';
import { CompanyModule } from '../company/company.module';
import { ProductModule } from '../product/product.module';
import { TrainingModule } from '../training/training.module';
import { ExperienceModule } from '../experience/experience.module';
import { UserModule } from '../user/user.module';
import { CertificateOption } from './entities/certificate-option.entity';
import { TrainingCertificateOption } from './entities/training-certificate-option.entity';
import { ExperienceCertificateOption } from './entities/experience-certificate-option.entity';
import { TrainingCertificateOptionRepository } from 'src/repositories/training-certificate-options.repository';
import { ExperienceCertificateOptionRepository } from 'src/repositories/experience-certificate-options.repository';
import { CertificateMapperProfile } from './certificate.mapper';
import { PdfModule } from '../pdf/pdf.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Certificate,
      CertificateOption,
      TrainingCertificateOption,
      ExperienceCertificateOption,
    ]),
    BookingModule,
    CompanyModule,
    ProductModule,
    TrainingModule,
    ExperienceModule,
    PdfModule,
  ],
  providers: [
    CertificateMapperProfile,
    { provide: 'CertificateServiceInterface', useClass: CertificateService },
    CertificateRepository,
    TrainingCertificateOptionRepository,
    ExperienceCertificateOptionRepository,
  ],
  controllers: [CertificateController],
})
export class CertificateModule {}
