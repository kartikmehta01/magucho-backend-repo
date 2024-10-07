import { DeepPartial, ObjectLiteral } from 'typeorm';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';

export class BaseUpdateDto<T> {
  set: QueryDeepPartialEntity<T>;
  where?: Partial<T> | { [K in keyof T]?: string };
}
