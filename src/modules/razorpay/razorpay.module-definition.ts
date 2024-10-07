import { ConfigurableModuleBuilder } from '@nestjs/common';
import { RazorpayModuleOptions } from './interfaces/razorpayOptions.interface';
export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } =
  new ConfigurableModuleBuilder<RazorpayModuleOptions>()
    .setClassMethodName('forRoot')
    .build();
