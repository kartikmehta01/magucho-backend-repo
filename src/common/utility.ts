import * as crypto from 'crypto';
import { IFormDataBodyHandler } from './decorators/form.decorator';
import { isString } from 'lodash';
import { BadRequestException } from '@nestjs/common';
import { MESSAGE } from './constants';
import { AbstractEntity } from './entities/abstract.entity';
import * as Joi from 'joi';
import { DeepPartial } from 'typeorm';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { Role } from './types/role';
import { ValueLabelPair } from './types/common.type';

export const HttpResponse = (
  data: unknown | string,
  message?: string,
  statusCode?: number,
) => {
  return {
    statusCode: statusCode,
    message: message ?? (typeof data === 'string' ? data : undefined),
    data: typeof data != 'string' ? data : undefined,
  };
};

export const getJson = (data: unknown) => {
  try {
    data = data ? JSON.parse(data as string) : undefined;
  } catch (e) {}
  return data;
};

export const password = (password: string) =>
  crypto.createHmac('sha256', password).digest('hex');

export const randomString = () => Math.random().toString(36).slice(2);

export const formatQuery = (data: Object, config: IFormDataBodyHandler) => {
  if (data) {
    Object.keys(config).forEach((key) => {
      if (isString(data[key]) && config[key] === 'Array') {
        data[key] = String(data[key]).split(',');
      }
      if (isString(data[key]) && config[key] === 'Number') {
        data[key] = Number(data[key]);
      }
      if (isString(data[key]) && config[key] === 'Date') {
        data[key] = String(data[key]);
      }
      if (isString(data[key]) && config[key] === 'JSON') {
        try {
          data[key] = JSON.parse(data[key]);
        } catch (e) {
          throw new BadRequestException(MESSAGE.INVALID_JSON_F(key));
        }
      }
    });
  }
  return data;
};

export const isNullOrEmpty = (data: unknown) => {
  return (
    data === null ||
    (typeof data === 'object' && Object.keys(data).length === 0) ||
    (Array.isArray(data) && data.length === 0)
  );
};

export const isEntityActive = (item: AbstractEntity) => {
  return item.deletedAt == null || item.deletedAt == undefined;
};
export const customArrayValidation = (maxLength: number) =>
  Joi.string()
    .custom((value, helper) => {
      if (typeof value !== 'string' || value.trim().length == 0) {
        return helper.error('any.invalid');
      }
      const result = value.trim();
      return result.length > maxLength
        ? helper.error('any.maxLength')
        : result.split(',');
    })
    .messages({
      'any.invalid': 'Invalid Input',
      'any.maxLength': `Maximum Allowed string length is ${maxLength}`,
    });

export const singleOrArray = (itemSchema) =>
  Joi.alternatives().try(itemSchema, Joi.array().items(itemSchema));

export const getEnumKeyByValue = <T>(
  enumType: T,
  enumValue: string,
): keyof T | undefined => {
  return (Object.keys(enumType) as (keyof T)[]).find(
    (key) => enumType[key] === enumValue,
  );
};

export function containsKeys<T>(data: T, keys: Array<keyof T>): boolean {
  return keys.some((key) => Object.keys(data).includes(key as string));
}

export function partialEntity<T>(entity: T, data: Object): DeepPartial<T> {
  return Object.keys(entity).reduce((result, key) => {
    if (entity[key] || data[key]) {
      result[key] = entity[key];
    }
    return result;
  }, {}) as DeepPartial<T>;
}

export function checkRequired<T>(
  data: T,
  keys: Array<keyof T>,
): { isValid: boolean; error: string | null } {
  const missingKeys: Array<keyof T> = [];

  for (const key of keys) {
    if (
      data[key] === null ||
      data[key] === undefined ||
      Number.isNaN(data[key])
    ) {
      missingKeys.push(key);
    }
  }

  if (missingKeys.length === 0) {
    return { isValid: true, error: null };
  } else {
    const error = `Values for ${missingKeys.join(', ')} are required`;
    return { isValid: false, error };
  }
}

export function isCompanyApproved(data: AuthPayload): boolean {
  let isApproved = true;
  if (data.active_role === Role.VENDOR) {
    isApproved =
      data.companies.find((comp) => comp.id === data.active_companyId)
        ?.isApproved ?? false;
  }
  return isApproved;
}

export function getPartialObject<T>(data: T, keys: Array<keyof T>): Partial<T> {
  const result: Partial<T> = {};

  keys.forEach((key) => {
    // if (data[key] !== null && data[key] !== undefined) {
    result[key] = data[key];
    // }
  });

  return result;
}

export function generateValueLabelArray<T>(
  array: T[],
  valueExtractor: (item: T) => string,
  labelExtractor: (item: T) => string,
): ValueLabelPair<T>[] {
  return array.map((item) => ({
    value: valueExtractor(item),
    label: labelExtractor(item),
  }));
}
