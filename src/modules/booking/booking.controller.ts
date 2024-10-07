import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { MESSAGE } from 'src/common/constants';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/types/role';
import { GetUser } from 'src/authentication/get-user.decorator';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { formatQuery } from 'src/common/utility';
import { BookingBaseFilterDto } from 'src/common/dtos/booking-base-filter.dto';
import { CreateAssetReviewDto } from 'src/common/dtos/create-asset-review.dto';
import { TrainingServiceInterface } from '../training/interfaces/training.service.interface';
import { ExperienceServiceInterface } from '../experience/interfaces/experience.service.interface';
import { UserServiceInterface } from '../user/interfaces/user.service.interface';
import { UpdateBookingStatusDto } from './dtos/update-booking-status.dto';
import { BookingServiceInterface } from './interfaces/booking.service.interface';
import { CancellationQuoteDto } from './dtos/cancellation-quote.dto';
import { ActiveGuard } from 'src/authentication/active.guard';
import { TransactionInterceptor } from 'src/common/interceptors/transaction.interceptor';
import { Public } from 'src/common/decorators/public.decorator';
import { BOOKING_MESSAGE } from './constants';
import { SecretAuthDto } from 'src/common/dtos/secret-auth.dto';

@ApiTags('Bookings')
@Controller('bookings')
export class BookingController {
  constructor(
    @Inject('BookingServiceInterface')
    private readonly bookingService: BookingServiceInterface,
    @Inject('TrainingServiceInterface')
    private readonly trainingService: TrainingServiceInterface,
    @Inject('ExperienceServiceInterface')
    private readonly experienceService: ExperienceServiceInterface,
    @Inject('UserServiceInterface')
    private readonly userService: UserServiceInterface,
  ) {}

  @Roles(Role.ADMIN, Role.VENDOR)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/')
  getAllBookings(
    @Query() filter: BookingBaseFilterDto,
    @GetUser() user: AuthPayload,
  ) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
    });
    let companyId;
    if (user.active_role === Role.VENDOR) {
      companyId = user.active_companyId;
    }
    return this.bookingService.getAllBookings(filter, companyId);
  }

  @Roles(Role.ADMIN, Role.VENDOR)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/status-data')
  getAllBookingStatuses() {
    return this.bookingService.getAllBookingStatuses();
  }

  @Post('/update-unmarked')
  @Public()
  @UseInterceptors(TransactionInterceptor)
  updateUnmarkedBookings(@Body() data: SecretAuthDto) {
    return this.bookingService.updatePastUnmarkedBookings(data);
  }

  @Roles(Role.CUSTOMER, Role.ADMIN, Role.VENDOR)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:id')
  getBookingDetails(
    @Param('id') bookingIdOrNumber: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.bookingService.getBookingDetails(bookingIdOrNumber, user);
  }

  @Roles(Role.ADMIN, Role.VENDOR, Role.CUSTOMER)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:id/history')
  getBookingHistory(
    @Param('id') bookingId: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.bookingService.getBookingHistory(bookingId, user);
  }

  @Roles(Role.CUSTOMER, Role.ADMIN, Role.VENDOR)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:bookingIdOrNumber/cancellation-quote')
  getCancellationQuote(
    @Param('bookingIdOrNumber') bookingIdOrNumber: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.bookingService.getCancellationQuote(bookingIdOrNumber, user);
  }

  @Roles(Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(BOOKING_MESSAGE.CANCELLED)
  @Patch('/:id/cancel')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  cancelBooking(
    @Param('id') id: string,
    @GetUser() user: AuthPayload,
    @Body() cancellationQuote: CancellationQuoteDto,
  ) {
    return this.bookingService.cancelBooking(id, user, cancellationQuote);
  }

  @Roles(Role.ADMIN, Role.VENDOR)
  @ApiBearerAuth()
  @Patch('/:id/change-status')
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Booking Status')
  @ApiBody({ type: UpdateBookingStatusDto })
  @UseInterceptors(TransactionInterceptor)
  @UseGuards(ActiveGuard)
  updateBookingStatus(
    @Param('id') bookingId: string,
    @Body() updateBookingStatusDto: UpdateBookingStatusDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.bookingService.updateBookingStatus(
      bookingId,
      updateBookingStatusDto,
      user,
    );
  }

  // Reviews Section

  @Roles(Role.ADMIN, Role.VENDOR, Role.CUSTOMER)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:id/training-review')
  getTrainingReviewDetails(
    @Param('id') bookingId: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.getTrainingReviewDetails(user, bookingId, true);
  }

  @Roles(Role.ADMIN, Role.VENDOR, Role.CUSTOMER)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:id/experience-review')
  getExperienceReviewDetails(
    @Param('id') bookingId: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.experienceService.getExperienceReviewDetails(
      user,
      bookingId,
      true,
    );
  }

  @Roles(Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:id/user-review')
  getUserReviewDetails(
    @Param('id') bookingId: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.userService.getUserReviewDetails(user.id, bookingId, true);
  }

  @ApiBearerAuth()
  @Roles(Role.CUSTOMER, Role.VENDOR)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Review')
  @Post('/:bookingNumber/review-training')
  @UseGuards(ActiveGuard)
  createTrainingReview(
    @Param('bookingNumber') bookingNumber: string,
    @Body() trainingReviewDto: CreateAssetReviewDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.addTrainingReview(
      trainingReviewDto,
      user.id,
      bookingNumber,
    );
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Review')
  @Post('/:bookingNumber/review-experience')
  @UseGuards(ActiveGuard)
  createExperienceReview(
    @Param('bookingNumber') bookingNumber: string,
    @Body() experienceReviewDto: CreateAssetReviewDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.experienceService.addExperienceReview(
      experienceReviewDto,
      user.id,
      bookingNumber,
    );
  }

  @Roles(Role.VENDOR)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Review')
  @Post('/:bookingNumber/review-user')
  @UseGuards(ActiveGuard)
  createUserReview(
    @Param('bookingNumber') bookingNumber: string,
    @Body() userReviewDto: CreateAssetReviewDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.userService.addUserReview(userReviewDto, user, bookingNumber);
  }
}
