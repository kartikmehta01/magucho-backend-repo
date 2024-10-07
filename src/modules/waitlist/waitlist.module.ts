import { forwardRef, Module } from '@nestjs/common';
import { WaitlistController } from './waitlist.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WaitlistMapperProfile } from './waitlist.mapper';
import { WaitlistService } from './waitlist.service';
import { TrainingWaitlist } from './entities/training-waitlist.entity';
import { TrainingWaitlistRepository } from 'src/repositories/training-waitlist.repository';
import { ExperienceWaitlist } from '../entities';
import { ExperienceWaitlistRepository } from 'src/repositories/experience-waitlist.repository';
import { TrainingModule } from '../training/training.module';
import { ExperienceModule } from '../experience/experience.module';
import { ProducerModule } from 'src/providers/queue/producer/producer.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([TrainingWaitlist, ExperienceWaitlist]),
    forwardRef(() => TrainingModule),
    forwardRef(() => ExperienceModule),
    ProducerModule,
  ],
  providers: [
    WaitlistMapperProfile,
    { provide: 'WaitlistServiceInterface', useClass: WaitlistService },
    TrainingWaitlistRepository,
    ExperienceWaitlistRepository,
  ],
  exports: [
    { provide: 'WaitlistServiceInterface', useClass: WaitlistService },
    TrainingWaitlistRepository,
    ExperienceWaitlistRepository,
  ],

  controllers: [WaitlistController],
})
export class WaitlistModule {}
