import { ConfigurableModuleBuilder } from '@nestjs/common';
import { AWSModuleOptions } from './interfaces/awsOptions.interface';
export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } =
  new ConfigurableModuleBuilder<AWSModuleOptions>()
    .setClassMethodName('forRoot')
    .build();
