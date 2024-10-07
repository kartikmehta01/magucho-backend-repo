import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import logger from './logger';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  private winstonLoggerInfoLevel = this.createSingleLineLogger('info');

  createSingleLineLogger(logLevel: string) {
    return logger;
  }

  async use(req: Request, res: Response, next: NextFunction) {
    const requestId = (req['requestId'] = uuidv4());
    res.setHeader('X-Request-Id', req['requestId']);
    const { method, baseUrl } = req;
    this.winstonLoggerInfoLevel.info({
      message: `Start ${method} ${baseUrl}`,
      requestId,
      method,
      baseUrl,
    });

    next();
  }
}
