import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Response,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, map } from 'rxjs';
import { ResponseMessageKey } from '../decorators/response.decorator';
import { response } from 'express';
import { isNullOrEmpty } from '../utility';
import { MESSAGE } from '../constants';

export interface Response<T> {
  data: T;
}

// Custom type guard for PaginatedResponse<T>
function isPaginatedResponse<T>(data: any): data is PaginatedResponse<T> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'totalCount' in data &&
    'rows' in data
  );
}

@Injectable()
export class TransformationInterceptor<T>
  implements NestInterceptor<T, Response<T>>
{
  constructor(private reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<Response<T>> {
    const responseMessage = this.reflector.get<string>(
      ResponseMessageKey,
      context.getHandler(),
    );
    const statusCode = context.switchToHttp().getResponse().statusCode;
    const getResponseMessage = (data: unknown) => {
      return isNullOrEmpty(data)
        ? MESSAGE.NO_DATA
        : typeof data === 'string'
        ? data
        : responseMessage;
    };

    return next.handle().pipe(
      map((data_) => {
        let { message_, ...data } = data_ ?? {};
        let response;
        if (isPaginatedResponse<T>(data)) {
          response = {
            addittionalData: data.addittionalData,
            data: data.rows,
            statusCode,
            pageInfo: {
              totalCount: data.totalCount,
              totalPage: Math.ceil(data.totalCount / data.limit),
              limit: data.limit,
              currentPage: data.page,
            },
            message: message_ ?? getResponseMessage(data.rows),
          };
        } else {
          data =
            typeof data_ === 'string' ||
            Array.isArray(data_) ||
            typeof data_ === 'number'
              ? data_
              : isNullOrEmpty(data)
              ? null
              : data;
          response = {
            data,
            statusCode,
            message: message_ ?? getResponseMessage(data),
          };
        }
        return response;
      }),
    );
  }
}
