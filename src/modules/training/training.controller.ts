import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { TrainingServiceInterface } from './interfaces/training.service.interface';
import { Public } from 'src/common/decorators/public.decorator';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { MESSAGE } from 'src/common/constants';
import { formatQuery } from 'src/common/utility';
import { CreateTrainingDto } from './dtos/create-training.dto';
import { AssetFilterDto } from 'src/common/dtos/asset-filter.dto';
import { GetUser } from '../../authentication/get-user.decorator';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/types/role';
import { LocationDto_ } from 'src/common/dtos/location.dto';
import { AssetInfoSectionDto_ } from 'src/common/dtos/asset-info-section.dto';
import { AssetDocDto_ } from 'src/common/dtos/asset-doc.dto';
import { PaginationFilterDto } from 'src/common/dtos/pagination-filter.dto';
import { ListingStatus } from 'src/common/types/listing-status';
import {
  BasePriceDto,
  CommissionDto,
  PriceOptionDto,
} from 'src/common/dtos/price-option.dto';
import { AssetSharingDetailsDto } from 'src/common/dtos/asset-sharing-details.dto';
import { AssetReferralDto } from 'src/common/dtos/asset-referral.dto';
import { SlotOptionDto } from 'src/common/dtos/slot-option.dto';
import { AssetScheduleDto } from 'src/common/dtos/asset-schedule.dto';
import { AssetScheduleTypeDto } from 'src/common/dtos/asset-schedule-type.dto';
import { ScheduledSlotDto } from 'src/common/dtos/scheduled-slot.dto';
import { TransactionInterceptor } from 'src/common/interceptors/transaction.interceptor';
import { AssetRefundPolicyDto_ } from 'src/common/dtos/asset-refund-policy.dto';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { Training } from '../entities';
import { CreateReviewCommentDto } from 'src/common/dtos/create-review-comment.dto';
import { AssetStatusHistoryDto } from 'src/common/dtos/asset-status-history.dto';
import { ActiveGuard } from 'src/authentication/active.guard';
import { CreateSlotOptionDto } from 'src/common/dtos/create-slot-option.dto';
import { CreatePriceOptionDto } from 'src/common/dtos/create-price-option.dto';
import { SecretAuthDto } from 'src/common/dtos/secret-auth.dto';

@ApiTags('Trainings')
@Controller('trainings')
export class TrainingController {
  constructor(
    @Inject('TrainingServiceInterface')
    private readonly trainingService: TrainingServiceInterface,
  ) {}

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/')
  getTrainings(@Query() filter: AssetFilterDto, @GetUser() user: AuthPayload) {
    formatQuery(filter, {
      category: 'Array',
      tags: 'Array',
      locations: 'Array',
      vendorIds: 'Array',
    });
    filter.companyId = user?.active_companyId;
    if (!user || !user.active_role || user.active_role === Role.CUSTOMER) {
      filter.status = filter.showExpired
        ? ListingStatus.EXPIRED
        : ListingStatus.PUBLISHED;
    }
    return this.trainingService.findTrainings(filter, user);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Roles(Role.VENDOR, Role.ADMIN)
  @Get('/find')
  filterExperiences(
    @Query() filter: BaseFilterDto<Training>,
    @GetUser() user: AuthPayload,
  ) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
    });
    return this.trainingService.filterTrainings(filter, user);
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/attributes')
  getTrainingRatingAttributes() {
    return this.trainingService.getTrainingRatingAttributes();
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:trainingId/ratings')
  getTrainingRatings(@Param('trainingId') trainingId: string) {
    return this.trainingService.getTrainingRatings(trainingId);
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:trainingId/reviews')
  getTrainingReviews(
    @Query() filter: PaginationFilterDto,
    @Param('trainingId') trainingId: string,
  ) {
    return this.trainingService.getTrainingReviews(filter, trainingId);
  }

  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Review Comment')
  @Post('/reviews/:reviewId/comments')
  @UseGuards(ActiveGuard)
  createReviewComment(
    @Param('reviewId') reviewId: string,
    @Body() commentDto: CreateReviewCommentDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.addReviewComment(reviewId, commentDto, user);
  }

  @Public()
  @Post('/expire')
  expireTrainings(@Body() data: SecretAuthDto) {
    return this.trainingService.expirePastTrainings(data);
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @ApiBearerAuth()
  @Get('/:slug')
  getTraining(@Param('slug') slug: string, @GetUser() user: AuthPayload) {
    return this.trainingService.findTrainingBySlug(slug, user);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Training')
  @Post('/')
  @Roles(Role.VENDOR)
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  createTraining(
    @Body() trainingDto: CreateTrainingDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.addTraining(trainingDto, user);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Info Sections')
  @Post('/:idOrSlug/sections')
  @Roles(Role.VENDOR)
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  upsertTrainingInfoSections(
    @Param('idOrSlug') idOrSlug: string,
    @Body() trainingSectionDtos: AssetInfoSectionDto_,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.upsertTrainingInfoSections(
      idOrSlug,
      trainingSectionDtos.sections,
      user,
    );
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Documents')
  @Post('/:idOrSlug/docs')
  @ApiBody({ type: AssetDocDto_ })
  @Roles(Role.VENDOR)
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  upsertTrainingDocs(
    @Param('idOrSlug') idOrSlug: string,
    @Body() training: AssetDocDto_,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.upsertTrainingDocs(
      idOrSlug,
      training.documents,
      user,
    );
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Locations')
  @Post('/:idOrSlug/locations-list')
  @Roles(Role.VENDOR)
  @ApiBody({ type: LocationDto_ })
  @UseGuards(ActiveGuard)
  updateTrainingLocationsList(
    @Param('idOrSlug') idOrSlug: string,
    @Body()
    training: LocationDto_,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.updateTrainingLocationsList(
      idOrSlug,
      training.locations,
      user,
    );
  }

  @Get('/:slug/sharing')
  @ApiBearerAuth()
  @Roles(Role.VENDOR, Role.ADMIN)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getSharingDetails(@Param('slug') slug: string) {
    return this.trainingService.getSharingDetails(slug);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS)
  @Patch('/:slug/sharing')
  @Roles(Role.VENDOR)
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  updateSharingDetails(
    @Param('slug') slug: string,
    @Body() updateSharingDetailsDto: AssetSharingDetailsDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.updateSharingDetails(
      slug,
      updateSharingDetailsDto,
      user,
    );
  }

  @Public()
  @Get('/:slug/refund-policy')
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getRefundPolicy(@Param('slug') slug: string) {
    return this.trainingService.getRefundPolicy(slug);
  }

  @Patch('/:id/refund-policy')
  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Refund Policy')
  @UseGuards(ActiveGuard)
  updateRefundPolicy(
    @Param('id') id: string,
    @Body() assetRefundPolicyDto: AssetRefundPolicyDto_,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.updateRefundPolicy(
      id,
      assetRefundPolicyDto,
      user,
    );
  }

  @Post('/:id/referral-requests')
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Referral Request')
  @UseGuards(ActiveGuard)
  createTrainingReferralRequest(
    @Param('id') id: string,
    @Body() assetReferralDto: AssetReferralDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.addTrainingReferralRequest(
      assetReferralDto,
      user,
      id,
    );
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Training')
  @Roles(Role.VENDOR)
  @Patch('/:idOrSlug')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  // Not everything will be allowed to be updated so we would most likely
  // need an updateTrainingDTO and use that in place of CreateTrainingDTO used here...
  updateTrainingPrimaryInfo(
    @Param('idOrSlug') idOrSlug: string,
    @Body() trainingDto: CreateTrainingDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.updateTraining(idOrSlug, trainingDto, user);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Training')
  @Roles(Role.VENDOR)
  @Delete('/:id')
  @UseGuards(ActiveGuard)
  removeTraining(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.trainingService.removeTraining(id, user);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  @Post('/:slug/wishlist')
  @UseGuards(ActiveGuard)
  addTrainingToWishlist(
    @Param('slug') slug: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.addTrainingToWishlist(slug, user.id);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.DELETE_SUCCESS)
  @Delete('/:slug/wishlist')
  @UseGuards(ActiveGuard)
  removeTrainingFromWishlist(
    @Param('slug') slug: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.removeTrainingFromWishlist(slug, user.id);
  }

  @Post('/:id/price-options')
  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Price Option')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  createPriceOption(
    @Param('id') id: string,
    @Body() option: CreatePriceOptionDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.createPriceOption(id, option, user);
  }

  @Get('/:id/price-options')
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Public()
  getTrainingPriceOptions(@Param('id') id: string) {
    return this.trainingService.getPriceOptions(id);
  }

  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Price Option')
  @Patch('/price-options/:id')
  @ApiBody({ type: PriceOptionDto })
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  updateCategory(
    @Param('id') id: string,
    @Body() option: PriceOptionDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.updatePriceOption(id, option, user);
  }

  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Price Option')
  @Delete('/price-options/:id')
  @UseGuards(ActiveGuard)
  remove(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.trainingService.removePriceOption(id, user);
  }

  @Patch('/:id/price')
  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Price')
  @UseGuards(ActiveGuard)
  updatePrice(
    @Param('id') id: string,
    @Body() data: BasePriceDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.updatePrice(id, data.basePrice, user);
  }

  @Patch('/:id/commission')
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Price Restrictions')
  @UseGuards(ActiveGuard)
  setCommission(
    @Param('id') id: string,
    @Body() commission: CommissionDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.setCommission(id, commission, user.id);
  }

  @Get('/:id/commission')
  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  getCommission(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.trainingService.getCommission(id, user?.active_companyId);
  }

  @Post('/:id/slot-options')
  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Slot Option')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  createSlotOption(
    @Param('id') id: string,
    @Body() option: CreateSlotOptionDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.createSlotOption(id, option, user);
  }

  @Get('/:id/slot-options')
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Public()
  getSlotOptions(@Param('id') id: string) {
    return this.trainingService.getSlotOptions(id);
  }

  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Slot Option')
  @Patch('/slot-options/:id')
  @ApiBody({ type: SlotOptionDto })
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  updateSlotOption(
    @Param('id') id: string,
    @Body() option: SlotOptionDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.updateSlotOption(id, option, user);
  }

  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Slot Option')
  @Delete('/slot-options/:id')
  @UseGuards(ActiveGuard)
  removeSlot(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.trainingService.removeSlotOption(id, user);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Schedule Type')
  @Patch('/:id/schedule-type')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  setScheduleType(
    @GetUser() user: AuthPayload,
    @Param('id') id: string,
    @Body() data: AssetScheduleTypeDto,
  ) {
    return this.trainingService.setScheduleType(id, data, user);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Schedule')
  @Post('/:id/schedule')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  createSchedule(
    @GetUser() user: AuthPayload,
    @Param('id') id: string,
    @Body() data: AssetScheduleDto,
  ) {
    return this.trainingService.createSchedule(id, data, user);
  }

  @Get('/:id/schedule')
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Public()
  getSchedule(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.trainingService.getSchedule(id, user);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.RESET_SUCCESS, 'Schedule')
  @Roles(Role.VENDOR)
  @Delete('/:id/clear-schedule')
  @UseGuards(ActiveGuard)
  clearSchedule(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.trainingService.clearSchedule(id, user);
  }

  @Public()
  @Get('/schedule/:id')
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getScheduleById(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.trainingService.getScheduleById(id, user);
  }

  //TODO: Add Vendor Auth
  @ApiBearerAuth()
  @Patch('/schedule/:id')
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Schedule')
  @Roles(Role.ADMIN, Role.VENDOR)
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  updateSchedule(
    @Param('id') id: string,
    @Body() data: AssetScheduleDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.updateSchedule(id, data, user);
  }

  //TODO: Add Vendor Auth
  @ApiBearerAuth()
  @Delete('/schedule/:id')
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Schedule')
  @Roles(Role.ADMIN, Role.VENDOR)
  @UseGuards(ActiveGuard)
  removeSchedule(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.trainingService.removeSchedule(id, user);
  }

  @Public()
  @Get('/scheduled-slots/:id')
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getScheduledSlotById(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.trainingService.getScheduledSlotById(id, user);
  }

  @Patch('/scheduled-slots/:id')
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Slot')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  updateDateSchedule(
    @Param('id') id: string,
    @Body() slot: ScheduledSlotDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.updateScheduledSlot(id, slot, user);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Training Status')
  @Patch('/:id/status')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  updateTrainingStatus(
    @GetUser() user: AuthPayload,
    @Param('id') id: string,
    @Body() update: AssetStatusHistoryDto,
  ) {
    return this.trainingService.updateTrainingStatus(
      id,
      user,
      update.status,
      update.remarks,
    );
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Training Status')
  @Patch('/:id/:status')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  updateRequest(
    @GetUser() user: AuthPayload,
    @Param('id') id: string,
    @Param('status') status: ListingStatus,
  ) {
    return this.trainingService.updateTrainingStatus(id, user, status);
  }
}
