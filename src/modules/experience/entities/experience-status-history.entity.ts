import { AutoMap } from '@automapper/classes';
import { AbstractHistoryEntity } from '../../../common/entities/abstract.history.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { ListingStatus } from '../../../common/types/listing-status';
import { Experience } from './experience.entity';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';
import { Tables } from '../../../database/tables.enum';

@Entity(Tables.ExperienceStatusHistory)
export class ExperienceStatusHistory extends AbstractHistoryEntity {
  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.HISTORY.STATUS.MAX })
  status: ListingStatus;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.HISTORY.REMARKS.ENTITY.MAX,
    nullable: true,
  })
  remarks: string;

  @AutoMap()
  @Column({ type: 'uuid' })
  experienceId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => Experience)
  @JoinColumn({ name: 'experience_id' })
  experience: Experience;
}
