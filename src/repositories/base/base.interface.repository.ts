import {
  DeepPartial,
  DeleteResult,
  FindManyOptions,
  FindOneOptions,
  FindOptionsWhere,
  QueryBuilder,
  SelectQueryBuilder,
} from 'typeorm';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { EntityPartial } from 'src/common/entities/entity.partial';
import { BaseUpdateDto } from 'src/common/dtos/base-update.dto';

export interface BaseRepositoryInterface<T> {
  save(data: T | any): Promise<T>;
  saveWithAudit(data: T | any, userId: string): Promise<T>;
  update(criteria: string | FindOptionsWhere<T>, record: DeepPartial<T>);

  create(data: T | any): Promise<T>;
  createWithAudit(data: T | any, userId: string): Promise<T>;

  findOneById(id: string): Promise<T>; // this is of no use to us as our id is guid??

  findOneByIdOrThrowError(id: string): Promise<T>;

  findByCondition(filterCondition: any): Promise<T>;

  findAll(options?: FindManyOptions<T>): Promise<T[]>;

  delete(id: number): Promise<DeleteResult>; // this is of no use to us as our id is guid??

  findWithRelations(relations: any): Promise<T[]>;

  advanceFilterBuilder(filter: BaseFilterDto<T>): SelectQueryBuilder<T>;

  findOne(option: FindOneOptions<T>): Promise<T>;

  findOneOrThrowError(option: FindOneOptions<T>): Promise<T>;

  softRemove(entity: T): Promise<T>;

  softRemoveList(entities: T[]): Promise<T[]>;
  softRemoveWithAudit(entity: EntityPartial<T>, userId: string): Promise<T>;
  updateBuilder(update: BaseUpdateDto<T>): SelectQueryBuilder<T>;
}
