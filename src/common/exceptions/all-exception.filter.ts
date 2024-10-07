import {
  Catch,
  ArgumentsHost,
  Inject,
  HttpException,
  ExceptionFilter,
  HttpAdapterHost,
  HttpStatus,
  InternalServerErrorException,
  BadRequestException,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER, WinstonLogger } from 'nest-winston';
import { Request, Response } from 'express';
import { Logger } from 'winston';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
    private readonly env: string,
  ) {}
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const request = ctx.getRequest<Request>();
    const requestId = request['requestId'];

    const { method, url } = request;
    let { message, stack, name } = exception as Error;
    const httpStatus =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    // TODO: Do not change the error message before logging
    if (
      name === InternalServerErrorException.name ||
      httpStatus === HttpStatus.INTERNAL_SERVER_ERROR
    ) {
      message = 'Something went wrong';
    }

    if (
      [
        BadRequestException.name,
        UnauthorizedException.name,
        ForbiddenException.name,
      ].includes(name)
    ) {
      this.logger.warn(`${name} ${method} ${url}`, {
        requestId,
        message: message,
        stackTrace: stack,
      });
    } else {
      this.logger.error(`${name} ${method} ${url}`, {
        requestId,
        message: message,
        stackTrace: stack,
      });
    }

    response.status(httpStatus).json({
      statusCode: httpStatus,
      message: `${message}`,
      error: name,
    });
  }
}
