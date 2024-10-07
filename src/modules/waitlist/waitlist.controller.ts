import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { WaitlistServiceInterface } from './interfaces/waitlist.service.interface';
import { TransactionInterceptor } from 'src/common/interceptors/transaction.interceptor';
import { Public } from 'src/common/decorators/public.decorator';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { MESSAGE } from 'src/common/constants';
import { ActiveGuard } from 'src/authentication/active.guard';
import { GetUser } from 'src/authentication/get-user.decorator';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { AssetType } from 'src/common/types/asset.type';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/types/role';
import { PaginationFilterDto } from 'src/common/dtos/pagination-filter.dto';

@ApiTags('Waitlist')
@Controller('waitlist')
export class WaitlistController {
  constructor(
    @Inject('WaitlistServiceInterface')
    private readonly waitlistService: WaitlistServiceInterface,
  ) {}

  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @ApiBearerAuth()
  @Get('/type/:type/slot/:slotId')
  getWaitlist(
    @Query() filter: PaginationFilterDto,
    @Param('slotId') slotId: string,
    @Param('type') type: AssetType,
  ) {
    return this.waitlistService.getWaitlist(slotId, type, filter);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  @Post('/type/:type/slot/:slotId')
  @UseGuards(ActiveGuard)
  addUserToWaitlist(
    @Param('slotId') slotId: string,
    @Param('type') type: AssetType,
    @GetUser() user: AuthPayload,
  ) {
    return this.waitlistService.addUserToWaitlist(slotId, user.id, type);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.DELETE_SUCCESS)
  @Delete('/type/:type/slot/:slotId')
  @UseGuards(ActiveGuard)
  removeUserFromWaitlist(
    @Param('slotId') slotId: string,
    @Param('type') type: AssetType,
    @GetUser() user: AuthPayload,
  ) {
    return this.waitlistService.removeUserFromWaitlist(slotId, user.id, type);
  }
}
