import { Controller, Get, Inject } from '@nestjs/common';
import { AppService } from './app.service';
import { AppConfigService } from './config/app/config.service';
import { Public } from './common/decorators/public.decorator';

@Public()
@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    public appConfigService: AppConfigService,
  ) {}

  @Get('health')
  health() {
    return this.appService.health();
  }
}
