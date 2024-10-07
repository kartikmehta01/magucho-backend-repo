import { Entity, Column, ManyToOne, JoinColumn, Unique, Index } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { AutoMap } from '@automapper/classes';
import { AssetRefundPolicy } from '../../../common/entities/asset-refund-policy.entity';
import { Experience } from './experience.entity';

@Entity({ name: Tables.ExperienceRefundPolicy })
export class ExperienceRefundPolicy extends AssetRefundPolicy {
  @Index()
  @ManyToOne(() => Experience, (experience) => experience.refundPolicies)
  @JoinColumn({ name: 'experience_id' })
  experience: Experience;

  @AutoMap()
  @Column({ type: 'uuid' })
  experienceId: string;
}
