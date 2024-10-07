import { Tables } from 'src/database/tables.enum';
import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { CertificateOption } from './certificate-option.entity';
import { Experience } from '../../../modules/entities';

@Entity({ name: Tables.ExperienceCertificateOption })
@Unique(['name', 'experienceId'])
export class ExperienceCertificateOption extends CertificateOption {
  @Index()
  @AutoMap()
  @ManyToOne(() => Experience, { nullable: false })
  @JoinColumn({ name: 'experience_id' })
  experience: Experience;

  @AutoMap()
  @Column({ type: 'uuid' })
  experienceId: string;
}
