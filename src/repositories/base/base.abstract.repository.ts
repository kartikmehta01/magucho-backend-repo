import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { BaseRepositoryInterface } from './base.interface.repository';
import {
  Between,
  Brackets,
  DataSource,
  DeepPartial,
  DeleteResult,
  EntityManager,
  EntityTarget,
  FindManyOptions,
  FindOneOptions,
  FindOptionsWhere,
  QueryBuilder,
  Repository,
  SelectQueryBuilder,
  UpdateResult,
} from 'typeorm';
import { isArray, isString, orderBy } from 'lodash';
import { ALIAS_KEY } from 'src/common/constants';
import { GetUser } from '../../authentication/get-user.decorator';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { EntityPartial } from 'src/common/entities/entity.partial';
import { BaseUpdateDto } from 'src/common/dtos/base-update.dto';
import { ENTITY_MANAGER_KEY } from 'src/common/interceptors/transaction.interceptor';
import { Request } from 'express';
import { BadRequestException } from '@nestjs/common';

export abstract class BaseAbstractRepository<T>
  implements BaseRepositoryInterface<T>
{
  private entityRepository: Repository<T>;
  protected entity: EntityTarget<T>;

  protected constructor(
    entityRepository: Repository<T>,
    private request?: Request,
  ) {
    this.entityRepository = entityRepository;
    this.entity = entityRepository.target;
  }

  public getRepository() {
    const entityManager: EntityManager = this.request
      ? this.request[ENTITY_MANAGER_KEY]
      : null;
    return entityManager
      ? entityManager.getRepository(this.entity)
      : this.entityRepository;
  }

  public async create(data: DeepPartial<T>, userId = null): Promise<T> {
    if (userId) {
    }
    return this.getRepository().create(data);
  }

  public async save(data: DeepPartial<T>): Promise<T> {
    return this.getRepository().save(data);
  }

  public async increment(
    conditions: FindOptionsWhere<T>,
    propertyPath: string,
    value: string | number,
  ): Promise<UpdateResult> {
    return this.getRepository().increment(conditions, propertyPath, value);
  }
  public async decrement(
    conditions: FindOptionsWhere<T>,
    propertyPath: string,
    value: string | number,
  ): Promise<UpdateResult> {
    return this.getRepository().decrement(conditions, propertyPath, value);
  }

  public async createWithAudit(
    data: EntityPartial<T>,
    userId: string,
  ): Promise<T> {
    data.createdById = userId;
    return this.getRepository().create(data);
  }

  public async saveWithAudit(
    data: EntityPartial<T>,
    userId: string,
  ): Promise<T> {
    data.createdById = userId;
    return this.getRepository().save(data);
  }

  public async softRemoveWithAudit(
    entity: EntityPartial<T>,
    userId: string,
  ): Promise<T> {
    // TODO: This doesn't work. updatedById is not being set.
    //       Soft Remove only sets deletedAt,updatedAt. Nothing else.
    entity.updatedById = userId;
    return this.getRepository().softRemove(entity);
  }

  public async softRemoveListWithAudit(
    entities: EntityPartial<T>[],
    userId: string,
  ): Promise<(T & T)[]> {
    entities.map((entity) => {
      entity.updatedById = userId;
    });
    return this.getRepository().softRemove(entities);
  }

  public async createMultipleWithAudit(
    entities: EntityPartial<T>[],
    userId: string,
  ): Promise<(T & T)[]> {
    entities.map((entity) => {
      if (!entity.id) entity.createdById = userId;
      else entity.updatedById = userId;
    });
    return this.getRepository().create(entities);
  }

  public async saveMultipleWithAudit(
    entities: EntityPartial<T>[],
    userId: string,
  ): Promise<(T & T)[]> {
    entities.forEach((entity) => {
      if (!entity.id) entity.createdById = userId;
      else entity.updatedById = userId;
    });
    return this.getRepository().save(entities);
  }

  public async saveMultiple(entities: T[]): Promise<(T & T)[]> {
    return this.getRepository().save(entities);
  }

  //TODO: should update this to change the type of id param as per our case
  public async findOneById(id: string): Promise<T> {
    return this.getRepository().findOne({ where: { id } as any });
  }

  public async findOneByIdOrThrowError(id: string): Promise<T> {
    const entity = await this.getRepository().findOne({ where: { id } as any });
    if (!entity) {
      throw new BadRequestException('No Data Found');
    }
    return entity;
  }

  public async findOne(option: FindOneOptions<T>): Promise<T> {
    return this.getRepository().findOne(option);
  }

  public async findOneOrThrowError(option: FindOneOptions<T>): Promise<T> {
    const entity = await this.getRepository().findOne(option);
    if (!entity) {
      throw new BadRequestException('No Data Found');
    }
    return entity;
  }

  public async findByCondition(filterCondition: any): Promise<T> {
    return this.getRepository().findOne({ where: filterCondition });
  }

  // Need pagination.....
  public async findWithRelations(relations: any): Promise<T[]> {
    return this.getRepository().find(relations);
  }

  // Need pagination.....
  public async findAll(options?: FindManyOptions<T>): Promise<T[]> {
    return this.getRepository().find(options);
  }

  public async delete(id: number | string): Promise<DeleteResult> {
    return this.getRepository().delete(id);
  }

  public async deleteByCondition(
    condition: FindOptionsWhere<T>,
  ): Promise<DeleteResult> {
    return this.getRepository().delete(condition);
  }

  async update(criteria: string | FindOptionsWhere<T>, record: DeepPartial<T>) {
    if (isString(criteria)) {
      return this.getRepository().update(
        { id: criteria } as any,
        record as any,
      );
    } else {
      return this.getRepository().update(criteria, record as any);
    }
  }

  public advanceFilterBuilder(filter: BaseFilterDto<T>): SelectQueryBuilder<T> {
    if (filter.relations) {
      filter.relations = this.addKeyAsPrefixWithDot(filter.relations);
    }

    const alias = ALIAS_KEY();
    const queryBuilder = this.getRepository().createQueryBuilder(alias);

    if (filter.where && Object.keys(filter.where).length) {
      Object.keys(filter.where).forEach((key) => {
        if (key.includes('$between')) {
          queryBuilder.andWhere(
            key.split('$between')[0],
            Between(filter.where[key][0], filter.where[key][1]),
          );
        } else if (key.includes('$gte')) {
          const keyPrefix = key.split('$gte')[0];
          const param = keyPrefix.includes('.')
            ? keyPrefix
            : `${alias + '.' + keyPrefix}`;
          const fnPre = key.split('$gte')[1]?.split('$val')[0] ?? '';
          const fnPost = key.split('$gte')[1]?.split('$val')[1] ?? '';
          queryBuilder.andWhere(
            `${param} >= ${fnPre} :${keyPrefix + '.gte'} ${fnPost}`,
            {
              [`${keyPrefix + '.gte'}`]: filter.where[key],
            },
          );
        } else if (key.includes('$lte')) {
          const keyPrefix = key.split('$lte')[0];
          const param = keyPrefix.includes('.')
            ? keyPrefix
            : `${alias + '.' + keyPrefix}`;
          const fnPre = key.split('$lte')[1]?.split('$val')[0] ?? '';
          const fnPost = key.split('$lte')[1]?.split('$val')[1] ?? '';
          queryBuilder.andWhere(
            `${param} <= ${fnPre} :${keyPrefix + '.lte'} ${fnPost}`,
            {
              [`${keyPrefix + '.lte'}`]: filter.where[key],
            },
          );
        } else if (key.includes('$lt')) {
          const keyPrefix = key.split('$lt')[0];
          const param = keyPrefix.includes('.')
            ? keyPrefix
            : `${alias + '.' + keyPrefix}`;
          const fnPre = key.split('$lt')[1]?.split('$val')[0] ?? '';
          const fnPost = key.split('$lt')[1]?.split('$val')[1] ?? '';
          queryBuilder.andWhere(
            `${param} < ${fnPre} :${keyPrefix + '.lt'} ${fnPost}`,
            {
              [`${keyPrefix + '.lt'}`]: filter.where[key],
            },
          );
        } else if (key.includes('$ne')) {
          const keyPrefix = key.split('$ne')[0];
          const param = keyPrefix.includes('.')
            ? keyPrefix
            : `${alias + '.' + keyPrefix}`;
          const fnPre = key.split('$ne')[1]?.split('$val')[0] ?? '';
          const fnPost = key.split('$ne')[1]?.split('$val')[1] ?? '';
          queryBuilder.andWhere(
            `${param} != ${fnPre} :${keyPrefix + '.ne'} ${fnPost}`,
            {
              [`${keyPrefix + '.ne'}`]: filter.where[key],
            },
          );
        } else if (Array.isArray(filter.where[key])) {
          // const lowerCasedValues = filter.where[key].map(value => value.toLowerCase()); // Convert values to lowercase
          let params = key.includes('.')
            ? `${key} IN(:...${key})`
            : `${alias + '.' + key} IN(:...${key})`;
          // For columns that are array in database, use && operator to match array column against set of values
          if (key === 'tags') {
            params = `${alias + '.' + key} && :${key}`;
          }
          queryBuilder.andWhere(params, {
            [key]: filter.where[key],
          });
        } else if (key.includes('.')) {
          if (filter.where[key] === null) {
            queryBuilder.andWhere(`${key} IS NULL`);
          } else if (
            key.toLowerCase().includes('id') ||
            typeof filter.where[key] == 'boolean'
          ) {
            queryBuilder.andWhere(`${key} = :${key}`, {
              [`${key}`]: filter.where[key],
            }); // handle $like
          } else if (filter.where[key].includes('$like')) {
            const searchTerm = filter.where[key]
              .split('$like')[1]
              .toLowerCase();
            queryBuilder.andWhere(`LOWER(${key}) ILIKE :${key}`, {
              [`${key}`]: `%${searchTerm}%`,
            });
          } else {
            queryBuilder.andWhere(`LOWER(${key}) = :${key}`, {
              [`${key}`]: filter.where[key].toLowerCase(),
            });
          }
        } else {
          if (filter.where[key] === null) {
            queryBuilder.andWhere(`${alias + '.' + key} IS NULL`);
          } else if (
            key.toLowerCase().includes('id') ||
            typeof filter.where[key] == 'boolean'
          ) {
            queryBuilder.andWhere(`${alias + '.' + key} = :${key}`, {
              [`${key}`]: filter.where[key],
            });
          } else if (filter.where[key].includes('$like')) {
            const searchTerm = filter.where[key]
              .split('$like')[1]
              .toLowerCase();
            queryBuilder.andWhere(`LOWER(${alias + '.' + key}) ILIKE :${key}`, {
              [`${key}`]: `%${searchTerm}%`,
            });
          } else {
            queryBuilder.andWhere(`LOWER(${alias + '.' + key}) = :${key}`, {
              [`${key}`]: filter.where[key].toLowerCase(),
            });
          }
        }
      });
    }

    //TODO: input Sanitization here and other applicable places to prevent SQL injection
    if (filter.search) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          (filter.searchColumns ?? []).map((column) => {
            qb.orWhere(
              `${
                column?.includes('.') ? column : `${alias}.${column}`
              } ILIKE :${column}_s`,
              { [`${column}_s`]: `%${filter.search}%` },
            );
          });
        }),
      );
    }

    //TODO: check if we should be using Skip & take instead as per this method's comment in querybuilder
    if (filter.page) queryBuilder.skip((filter.page - 1) * filter.limit);
    if (filter.limit) queryBuilder.take(filter.limit);

    filter.sort?.forEach((sort) => {
      Object.keys(sort).forEach((key) => {
        if (key.includes('.')) {
          queryBuilder.addOrderBy(key, sort[key]);
        } else {
          queryBuilder.addOrderBy(`${alias}.${key}`, sort[key]);
        }
      });
    });

    if (filter.relations && Object.keys(filter.relations).length) {
      Object.keys(filter.relations).forEach((key) => {
        if (key.includes('.')) {
          const keyParts = key.split('.');
          if (isArray(filter.relations[key])) {
            queryBuilder
              .leftJoin(`${keyParts[0]}.${keyParts[1]}`, `${keyParts[1]}`)
              .addSelect(filter.relations[key], `${keyParts[1]}`);
          } else {
            console.log(`${keyParts[0]}.${keyParts[1]}`);
            queryBuilder.leftJoinAndSelect(
              `${keyParts[0]}.${keyParts[1]}`,
              `${keyParts[1]}`,
            );
          }
        } else {
          if (isArray(filter.relations[key])) {
            queryBuilder
              .leftJoin(`${alias}.${key}`, `${key}`)
              .addSelect(filter.relations[key], `${key}`);
          } else {
            console.log(`${alias}.${key}`, `${key}`);
            queryBuilder.leftJoinAndSelect(`${alias}.${key}`, `${key}`);
          }
        }
      });
    }

    return queryBuilder;
  }

  private addKeyAsPrefixWithDot(object: { [key: string]: string[] | boolean }) {
    const object_: { [key: string]: string[] | boolean } = {};
    Object.keys(object).forEach((o) => {
      const key = o.split('.').pop();
      object_[o] = isArray(object[o])
        ? (object[o] as string[]).map((o_) => `${key}.${o_}`)
        : object[o];
    });
    return object_;
  }

  public async softRemove(entity: T): Promise<T> {
    return this.getRepository().softRemove(entity);
  }

  public async softRemoveList(entities: T[]): Promise<T[]> {
    return this.getRepository().softRemove(entities);
  }

  public updateBuilder(update: BaseUpdateDto<T>): SelectQueryBuilder<T> {
    const queryBuilder = this.getRepository().createQueryBuilder();
    queryBuilder.update().set(update.set);

    for (const key in update.where) {
      queryBuilder.andWhere(`${key} = :${key}`, { [key]: update.where[key] });
    }
    return queryBuilder;
  }
}
