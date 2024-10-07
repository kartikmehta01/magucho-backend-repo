import {
  Catch,
  ArgumentsHost,
  BadRequestException,
  HttpServer,
  Inject,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { QueryFailedError } from 'typeorm';
import { Logger } from 'winston';

@Catch(QueryFailedError)
export class QueryErrorFilter extends BaseExceptionFilter {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
    private readonly env: string,
    protected readonly applicationRef?: HttpServer,
  ) {
    super(applicationRef);
  }

  public catch(exception: any, host: ArgumentsHost): any {
    const detail = exception.detail;
    var ex = exception;
    this.logger.info(
      `QueryError environment - ${this.env}, details - ${detail}`,
    );

    let frontEndMessage = 'Invalid Request';

    if (this.env === 'production') {
      ex = new BadRequestException(frontEndMessage);
      return super.catch(ex, host);
    }

    frontEndMessage += ' - ' + exception.detail;

    switch (exception.code) {
      case '23505':
        // Duplicate key value violates unique constraint
        ex = new BadRequestException(
          frontEndMessage + ' Detail only for dev - ' + exception.detail,
        );
        break;
      case '23502':
        // Null value in column violates not-null constraint
        ex = new BadRequestException(
          frontEndMessage + ' Detail only for dev - ' + exception.message,
        );
        break;
      case '23514':
        // Check violation
        if (exception.message.includes('experience_custom_slots')) {
          ex = new BadRequestException('Experience not available');
        } else if (exception.message.includes('training_custom_slots')) {
          ex = new BadRequestException('Training not available');
        } else {
          ex = new BadRequestException('Slot not available');
        }
        break;
      default:
        ex = new BadRequestException(
          `${exception.code}-${exception.detail ?? exception.message}`,
        );
        break;
    }
    return super.catch(ex, host);
  }
}
