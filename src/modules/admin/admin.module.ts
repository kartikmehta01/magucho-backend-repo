import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  BusinessIndustry,
  Category,
  HeroSection,
  HeroSectionImage,
  ServiceLocation,
} from '../entities';
import { AdminController } from './admin.controller';
import { CategoryMapperProfile } from './mappers/category/category.mapper';
import { CategoryService } from './services/category/category.service';
import { CategoryRepository } from '../../repositories/category.repository';
import { CategoryImage } from './entities/category/category-image.entity';
import { CategoryImagesRepository } from '../../repositories/category-images.repository';
import { ServiceLocationRepository } from 'src/repositories/service-location.repository';
import { ServiceLocationService } from './services/location/service-location.service';
import { ServiceLocationMapperProfile } from './mappers/service-location/service-location.mapper';
import { TrainingModule } from '../training/training.module';
import { ExperienceModule } from '../experience/experience.module';
import { ProductModule } from '../product/product.module';
import { UserModule } from '../user/user.module';
import { BusinessIndustryRepository } from 'src/repositories/business-industry.repository';
import { HeroSectionRepository } from 'src/repositories/hero-section.repository';
import { HeroSectionImageRepository } from 'src/repositories/hero-section-image.repository';
import { HeroSectionMapperProfile } from './mappers/hero-section/hero-section.mapper';
import { HeroSectionService } from './services/hero-section/hero-section.service';
//import { CurrentUserProvider } from 'src/providers/user/currentUser.provider';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Category,
      CategoryImage,
      ServiceLocation,
      BusinessIndustry,
      HeroSection,
      HeroSectionImage,
    ]),
    TrainingModule,
    ExperienceModule,
    ProductModule,
    UserModule,
  ],
  controllers: [AdminController],
  providers: [
    CategoryMapperProfile,
    CategoryRepository,
    CategoryImagesRepository,
    BusinessIndustryRepository,
    {
      provide: 'CategoryServiceInterface',
      useClass: CategoryService,
    },
    ServiceLocationMapperProfile,
    ServiceLocationRepository,
    {
      provide: 'ServiceLocationServiceInterface',
      useClass: ServiceLocationService,
    },
    { provide: 'HeroServiceInterface', useClass: HeroSectionService },
    HeroSectionMapperProfile,
    HeroSectionRepository,
    HeroSectionImageRepository,
  ],
  exports: [
    {
      provide: 'CategoryServiceInterface',
      useClass: CategoryService,
    },
    {
      provide: 'ServiceLocationServiceInterface',
      useClass: ServiceLocationService,
    },
    { provide: 'HeroServiceInterface', useClass: HeroSectionService },
    CategoryRepository,
    CategoryImagesRepository,
    ServiceLocationRepository,
    BusinessIndustryRepository,
  ],
})
export class AdminModule {}
