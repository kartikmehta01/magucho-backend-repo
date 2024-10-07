import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AppConfigService } from './config/app/config.service';
import { NestExpressApplication } from '@nestjs/platform-express';
import { RequestMethod, ValidationPipe } from '@nestjs/common';
import { APIPrefix } from './common/constants';
import { configSwagger } from './config/swagger/configuration';
import { QueryErrorFilter } from './common/interceptors/query-error-filter.interceptor';
import { AllExceptionsFilter } from './common/exceptions/all-exception.filter';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  app.setGlobalPrefix(APIPrefix.version, {
    exclude: [{ path: 'health', method: RequestMethod.GET }],
  });
  const { httpAdapter } = app.get(HttpAdapterHost);
  const appConfig: AppConfigService = app.get(AppConfigService);
  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));
  const loggerService = app.get(WINSTON_MODULE_NEST_PROVIDER);
  app.useGlobalFilters(
    new QueryErrorFilter(loggerService, appConfig.env, httpAdapter),
  );
  app.useGlobalFilters(new AllExceptionsFilter(loggerService, appConfig.env));
  if (appConfig.env === 'development') {
    configSwagger(app);
    app.enableCors();
  } else {
    app.enableCors({ origin: /https:\/\/(?:.*?\.)?magucho\.com/ });
  }
  await app.listen(appConfig.port);
}
bootstrap();
