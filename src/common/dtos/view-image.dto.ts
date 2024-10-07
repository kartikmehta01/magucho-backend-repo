import { AutoMap } from '@automapper/classes';
import { Expose } from 'class-transformer';
import { Role } from '../types/role';

export class ViewImageDto {
  @AutoMap()
  @Expose({ groups: [Role.ADMIN, Role.VENDOR] })
  id?: string;

  @AutoMap()
  fileName: string;

  @AutoMap()
  publicUrl: string;

  @AutoMap()
  isPrimary: boolean;

  @AutoMap()
  groupTag: string;

  @AutoMap()
  alt: string;
}
