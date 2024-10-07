import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ConfigurableModuleClass } from './razorpay.module-definition';
import { RazorpayService } from './razorpay.service';

@Module({
  providers: [RazorpayService],
  exports: [RazorpayService],
  imports: [ConfigModule],
})
export class RazorpayModule extends ConfigurableModuleClass {}
