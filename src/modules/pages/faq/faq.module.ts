import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Faq, FaqCategory } from '../../entities';
import { FaqRepository } from 'src/repositories/faq.repository';
import { FaqController } from './faq.controller';
import { FaqService } from './faq.service';
import { FaqCategoryRepository } from 'src/repositories/faq-category.repository';
import { FaqMapperProfile } from './faq.mapper';

@Module({
  imports: [TypeOrmModule.forFeature([Faq, FaqCategory])],
  controllers: [FaqController],
  providers: [
    FaqMapperProfile,
    { provide: 'FaqRepositoryInterface', useClass: FaqRepository },
    {
      provide: 'FaqCategoryRepositoryInterface',
      useClass: FaqCategoryRepository,
    },
    { provide: 'FaqServiceInterface', useClass: FaqService },
  ],
})
export class FaqModule {}
