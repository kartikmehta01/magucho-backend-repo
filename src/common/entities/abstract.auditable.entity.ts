import { AutoMap } from '@automapper/classes';
import { User } from '../../modules/entities';
import { Column, JoinColumn, ManyToOne } from 'typeorm';
import { AbstractEntity } from './abstract.entity';

export abstract class AbstractAuditableEntity extends AbstractEntity {
  @AutoMap()
  @Column({ type: 'uuid' })
  createdById: string;

  @AutoMap()
  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by_id' })
  createdBy: User;

  @AutoMap()
  @Column({ nullable: true, type: 'uuid' })
  updatedById: string;

  @AutoMap()
  @ManyToOne(() => User)
  @JoinColumn({ name: 'updated_by_id' })
  updatedBy: User;
}
