import { AutoMap } from '@automapper/classes';
import { Column } from 'typeorm';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { PublicFileDto } from '../../../common/dtos/file.dto';
import { SCHEMA_VALIDATIONS as CertificateValidations } from '../constants';

export abstract class CertificateOption extends AbstractAuditableEntity {
  @AutoMap()
  @Column({
    length: CertificateValidations.CERTIFICATE_OPTIONS.ENTITY.NAME.MAX,
  })
  name: string;

  @AutoMap()
  @Column({ type: 'jsonb', default: {} })
  logo: PublicFileDto;
}
