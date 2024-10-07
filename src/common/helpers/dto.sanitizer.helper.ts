import {
  ClassConstructor,
  instanceToPlain,
  plainToClass,
} from 'class-transformer';
import { Role } from '../types/role';

export class DTOSanitizerHelper {
  static SanitizeDTO<T>(
    entityToSanitize: T,
    entityClass: ClassConstructor<T>,
    userRole: Role,
  ): T {
    const transformedEntity = instanceToPlain(entityToSanitize, {
      groups: [userRole],
    });
    return plainToClass(entityClass, transformedEntity, {
      groups: [userRole],
    });
  }
}
