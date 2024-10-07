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
import { ExperienceServiceInterface } from './interfaces/experience.service.interface';
import { Public } from 'src/common/decorators/public.decorator';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { MESSAGE } from 'src/common/constants';
import { formatQuery } from 'src/common/utility';
import { CreateExperienceDto } from './dtos/create-experience.dto';
import { AssetFilterDto } from 'src/common/dtos/asset-filter.dto';
import { GetUser } from '../../authentication/get-user.decorator';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/types/role';
import { LocationDto_ } from 'src/common/dtos/location.dto';
import { AssetDocDto_ } from 'src/common/dtos/asset-doc.dto';
import { AssetInfoSectionDto_ } from 'src/common/dtos/asset-info-section.dto';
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
import { AssetScheduleTypeDto } from 'src/common/dtos/asset-schedule-type.dto';
import { AssetScheduleDto } from 'src/common/dtos/asset-schedule.dto';
import { ScheduledSlotDto } from 'src/common/dtos/scheduled-slot.dto';
import { TransactionInterceptor } from 'src/common/interceptors/transaction.interceptor';
import { AssetRefundPolicyDto_ } from 'src/common/dtos/asset-refund-policy.dto';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { Experience } from '../entities';
import { CreateReviewCommentDto } from 'src/common/dtos/create-review-comment.dto';
import { AssetStatusHistoryDto } from 'src/common/dtos/asset-status-history.dto';
import { ActiveGuard } from 'src/authentication/active.guard';
import { CreateSlotOptionDto } from 'src/common/dtos/create-slot-option.dto';
import { CreatePriceOptionDto } from 'src/common/dtos/create-price-option.dto';
import { SecretAuthDto } from 'src/common/dtos/secret-auth.dto';

@ApiTags('Experiences')
@Controller('experiences')
export class ExperienceController {
  constructor(
    @Inject('ExperienceServiceInterface')
    private readonly experienceService: ExperienceServiceInterface,
  ) {}

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/')
  getExperiences(
    @Query() filter: AssetFilterDto,
    @GetUser() user: AuthPayload,
  ) {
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
    return this.experienceService.findExperiences(filter, user);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Roles(Role.VENDOR, Role.ADMIN)
  @Get('/find')
  filterExperiences(
    @Query() filter: BaseFilterDto<Experience>,
    @GetUser() user: AuthPayload,
  ) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
    });
    return this.experienceService.filterExperiences(filter, user);
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/attributes')
  getExperienceRatingAttributes() {
    return this.experienceService.getExperienceRatingAttributes();
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:experienceId/ratings')
  getExperienceRatings(@Param('experienceId') experienceId: string) {
    return this.experienceService.getExperienceRatings(experienceId);
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:experienceId/reviews')
  getExperienceReviews(
    @Query() filter: PaginationFilterDto,
    @Param('experienceId') experienceId: string,
  ) {
    return this.experienceService.getExperienceReviews(filter, experienceId);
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
    return this.experienceService.addReviewComment(reviewId, commentDto, user);
  }

  @Public()
  @Post('/expire')
  expireExperiences(@Body() data: SecretAuthDto) {
    return this.experienceService.expirePastExperiences(data);
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @ApiBearerAuth()
  @Get('/:slug')
  getExperience(@Param('slug') slug: string, @GetUser() user: AuthPayload) {
    return this.experienceService.findExperienceBySlug(slug, user);
  }

  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Experience')
  @Post('/')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  createExperience(
    @Body() experienceDto: CreateExperienceDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.experienceService.addExperience(experienceDto, user);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Info Sections')
  @Post('/:idOrSlug/sections')
  @Roles(Role.VENDOR)
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  upsertExperienceInfoSections(
    @Param('idOrSlug') idOrSlug: string,
    @Body() experienceSectionDtos: AssetInfoSectionDto_,
    @GetUser() user: AuthPayload,
  ) {
    return this.experienceService.upsertExperienceInfoSections(
      idOrSlug,
      experienceSectionDtos.sections,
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
  upsertExperienceDocs(
    @Param('idOrSlug') idOrSlug: string,
    @Body() experience: AssetDocDto_,
    @GetUser() user: AuthPayload,
  ) {
    return this.experienceService.upsertExperienceDocs(
      idOrSlug,
      experience.documents,
      user,
    );
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Locations')
  @Post('/:idOrSlug/locations-list')
  @Roles(Role.VENDOR)
  @ApiBody({ type: LocationDto_ })
  @UseGuards(ActiveGuard)
  updateExperienceLocationsList(
    @Param('idOrSlug') idOrSlug: string,
    @Body()
    experience: LocationDto_,
    @GetUser() user: AuthPayload,
  ) {
    return this.experienceService.updateExperienceLocationsList(
      idOrSlug,
      experience.locations,
      user,
    );
  }

  @Get('/:slug/sharing')
  @ApiBearerAuth()
  @Roles(Role.VENDOR, Role.ADMIN)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getSharingDetails(@Param('slug') slug: string) {
    return this.experienceService.getSharingDetails(slug);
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
    return this.experienceService.updateSharingDetails(
      slug,
      updateSharingDetailsDto,
      user,
    );
  }

  @Public()
  @Get('/:slug/refund-policy')
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getRefundPolicy(@Param('slug') slug: string) {
    return this.experienceService.getRefundPolicy(slug);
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
    return this.experienceService.updateRefundPolicy(
      id,
      assetRefundPolicyDto,
      user,
    );
  }

  @Post('/:id/referral-requests')
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Referral Request')
  @UseGuards(ActiveGuard)
  createExperienceReferralRequest(
    @Param('id') id: string,
    @Body() assetReferralDto: AssetReferralDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.experienceService.addExperienceReferralRequest(
      assetReferralDto,
      user,
      id,
    );
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Experience')
  @Roles(Role.VENDOR)
  @Patch('/:idOrSlug')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  // Not everything will be allowed to be updated so we would most likely
  // need an updateExperienceDTO and use that in place of CreateExperienceDTO used here...
  updateExperiencePrimaryInfo(
    @Param('idOrSlug') idOrSlug: string,
    @Body() experienceDto: CreateExperienceDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.experienceService.updateExperience(
      idOrSlug,
      experienceDto,
      user,
    );
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Experience')
  @Roles(Role.VENDOR)
  @Delete('/:id')
  @UseGuards(ActiveGuard)
  removeExperience(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.experienceService.removeExperience(id, user);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  @Post('/:slug/wishlist')
  @UseGuards(ActiveGuard)
  addExperienceToWishlist(
    @Param('slug') slug: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.experienceService.addExperienceToWishlist(slug, user.id);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.DELETE_SUCCESS)
  @Delete('/:slug/wishlist')
  @UseGuards(ActiveGuard)
  removeExperienceFromWishlist(
    @Param('slug') slug: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.experienceService.removeExperienceFromWishlist(slug, user.id);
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
    return this.experienceService.createPriceOption(id, option, user);
  }

  @Get('/:id/price-options')
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Public()
  getExperiencePriceOptions(@Param('id') id: string) {
    return this.experienceService.getPriceOptions(id);
  }

  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Price Option')
  @Patch('/price-options/:id')
  @ApiBody({ type: PriceOptionDto })
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  updatePriceOption(
    @Param('id') id: string,
    @Body() option: PriceOptionDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.experienceService.updatePriceOption(id, option, user);
  }

  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Price Option')
  @UseGuards(ActiveGuard)
  @Delete('/price-options/:id')
  removePriceOption(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.experienceService.removePriceOption(id, user);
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
    return this.experienceService.setCommission(id, commission, user.id);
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
    return this.experienceService.updatePrice(id, data.basePrice, user);
  }

  @Get('/:id/commission')
  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS)
  getCommission(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.experienceService.getCommission(id, user?.active_companyId);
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
    return this.experienceService.createSlotOption(id, option, user);
  }

  @Get('/:id/slot-options')
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Public()
  getExperienceSlotOptions(@Param('id') id: string) {
    return this.experienceService.getSlotOptions(id);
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
    return this.experienceService.updateSlotOption(id, option, user);
  }

  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Slot Option')
  @Delete('/slot-options/:id')
  @UseGuards(ActiveGuard)
  removeSlot(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.experienceService.removeSlotOption(id, user);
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
    return this.experienceService.setScheduleType(id, data, user);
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
    return this.experienceService.createSchedule(id, data, user);
  }

  @Get('/:id/schedule')
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Public()
  getSchedule(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.experienceService.getSchedule(id, user);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.RESET_SUCCESS, 'Schedule')
  @Roles(Role.VENDOR)
  @Delete('/:id/clear-schedule')
  @UseGuards(ActiveGuard)
  clearSchedule(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.experienceService.clearSchedule(id, user);
  }

  @Public()
  @Get('/schedule/:id')
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getScheduleById(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.experienceService.getScheduleById(id, user);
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
    return this.experienceService.updateSchedule(id, data, user);
  }

  //TODO: Add Vendor Auth
  @ApiBearerAuth()
  @Delete('/schedule/:id')
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Schedule')
  @Roles(Role.ADMIN, Role.VENDOR)
  @UseGuards(ActiveGuard)
  removeSchedule(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.experienceService.removeSchedule(id, user);
  }

  @Public()
  @Get('/scheduled-slots/:id')
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getScheduledSlotById(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.experienceService.getScheduledSlotById(id, user);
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
    return this.experienceService.updateScheduledSlot(id, slot, user);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Experience Status')
  @Patch('/:id/status')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  updateExperienceStatus(
    @GetUser() user: AuthPayload,
    @Param('id') id: string,
    @Body() update: AssetStatusHistoryDto,
  ) {
    return this.experienceService.updateExperienceStatus(
      id,
      user,
      update.status,
      update.remarks,
    );
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Experience Status')
  @Patch('/:id/:status')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  updateRequest(
    @GetUser() user: AuthPayload,
    @Param('id') id: string,
    @Param('status') status: ListingStatus,
  ) {
    return this.experienceService.updateExperienceStatus(id, user, status);
  }
}
