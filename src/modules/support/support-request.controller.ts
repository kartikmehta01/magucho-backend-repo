import {
  Controller,
  Post,
  Body,
  Inject,
  UseGuards,
  Get,
  Query,
  Patch,
  Param,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { SupportRequestDto } from './dto/support-request.dto';
import { SupportRequestServiceInterface } from './interfaces/support-request.service.interface';
import { Public } from 'src/common/decorators/public.decorator';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { MESSAGE } from 'src/common/constants';
import { GetUser } from 'src/authentication/get-user.decorator';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { ConciergeRequestDto } from './dto/concierge-request.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/types/role';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { ConciergeRequest } from './entities/concierge-request.entity';
import { formatQuery } from 'src/common/utility';
import { UpdateConciergeRequestDto } from './dto/update-concierge-request.dto';
import { ActiveGuard } from 'src/authentication/active.guard';
import { RecaptchaGuard } from 'src/authentication/recaptcha.guard';

@ApiTags('Support')
@Controller('support')
export class SupportRequestController {
  constructor(
    @Inject('SupportRequestServiceInterface')
    private readonly supportRequestService: SupportRequestServiceInterface,
  ) {}

  @Post('/requests')
  @Public()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Support Request')
  @UseGuards(RecaptchaGuard)
  create(@Body() supportRequestDto: SupportRequestDto) {
    return this.supportRequestService.create(supportRequestDto);
  }

  @Post('/concierge-requests')
  @Public()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Concierge Request')
  @UseGuards(RecaptchaGuard)
  createConciergeRequest(@Body() conciergeRequestDto: ConciergeRequestDto) {
    return this.supportRequestService.addConciergeRequest(conciergeRequestDto);
  }

  @Patch('/concierge-requests/:id')
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Concierge Request')
  @ApiBody({ type: UpdateConciergeRequestDto })
  @UseGuards(ActiveGuard)
  updateConciergeRequestStatus(
    @Param('id') requestId: string,
    @Body() updateRequestStatusDto: UpdateConciergeRequestDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.supportRequestService.updateConciergeRequestStatus(
      requestId,
      updateRequestStatusDto,
      user,
    );
  }

  @Get('/concierge-requests')
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getConciergeRequests(
    @Query() filter: BaseFilterDto<ConciergeRequest>,
    @GetUser() user: AuthPayload,
  ) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
    });
    return this.supportRequestService.findConciergeRequests(filter, user);
  }

  @Get('/concierge-requests/:id')
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getConciergeRequestDetails(
    @Param('id') requestId: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.supportRequestService.getConciergeRequestDetails(
      requestId,
      user,
    );
  }
}
