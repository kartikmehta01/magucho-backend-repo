import { AutoMap } from '@automapper/classes';
import { SCHEMA_VALIDATIONS } from '../constants';
import { AbstractEntity } from '../../../common/entities/abstract.entity';
import { getNow } from '../../../common/helpers/date-time.helper';
import { Tables } from 'src/database/tables.enum';
import { Column, Entity } from 'typeorm';
import {
  SchedularProcessStatus,
  SchedularProcessType,
} from '../../../common/types/schedular-process.type';

@Entity({ name: Tables.SchedularProcess })
export class SchedularProcess extends AbstractEntity {
  constructor(
    processType: SchedularProcessType,
    processDescription: string,
    processDetails: any = {},
  ) {
    super();
    this.processType = processType;
    this.processDescription = processDescription;
    this.processStatus = SchedularProcessStatus.IN_PROGRESS;
    this.processNumber = getNow().valueOf().toString();
    this.processDetails = JSON.stringify(processDetails);
  }

  @AutoMap()
  @Column({
    unique: true,
    length: SCHEMA_VALIDATIONS.SCHEDULAR_PROCESS.PROCESS_NUMBER.ENTITY.MAX,
  })
  processNumber: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.SCHEDULAR_PROCESS.PROCESS_TYPE.ENTITY.MAX,
  })
  processType: SchedularProcessType;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.SCHEDULAR_PROCESS.PROCESS_STATUS.ENTITY.MAX,
  })
  processStatus: SchedularProcessStatus;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.SCHEDULAR_PROCESS.PROCESS_DESCRIPTION.ENTITY.MAX,
  })
  processDescription: string;

  @AutoMap()
  @Column({ type: 'jsonb', default: {} })
  processDetails: string;

  @AutoMap()
  @Column({
    nullable: true,
    length: SCHEMA_VALIDATIONS.SCHEDULAR_PROCESS.ERROR.ENTITY.MAX,
  })
  error: string;

  @AutoMap()
  @Column({ type: 'jsonb', default: {} })
  errorDetails: string;
}
