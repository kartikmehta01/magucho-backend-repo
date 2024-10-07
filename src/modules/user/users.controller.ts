import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Inject,
  UseGuards,
  Param,
  Query,
  Delete,
  UseInterceptors,
} from '@nestjs/common';
import { UserServiceInterface } from './interfaces/user.service.interface';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/types/role';
import { UpdateUserDto } from './dto/update-user.dto';
import { GetUser } from 'src/authentication/get-user.decorator';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { MESSAGE } from 'src/common/constants';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { AssetTypeFilterDto } from '../../common/dtos/asset-type-filter.dto';
import { PaginationFilterDto } from 'src/common/dtos/pagination-filter.dto';
import { TrainingServiceInterface } from '../training/interfaces/training.service.interface';
import { ExperienceServiceInterface } from '../experience/interfaces/experience.service.interface';
import { ProductServiceInterface } from '../product/interfaces/product.service.interface';
import { BookingService } from '../booking/booking.service';
import { BookingFilterDto } from 'src/common/dtos/booking-filter.dto';
import { UserAddressDto } from './dto/user-address.dto';
import { TransactionInterceptor } from 'src/common/interceptors/transaction.interceptor';
import { ActiveGuard } from 'src/authentication/active.guard';
import { BOOKING_MESSAGE } from '../booking/constants';

@ApiBearerAuth()
@UseGuards()
@ApiTags('Users')
@Controller('users')
export class UserController {
  constructor(
    @Inject('UserServiceInterface')
    private readonly userService: UserServiceInterface,
    @Inject('TrainingServiceInterface')
    private readonly trainingService: TrainingServiceInterface,
    @Inject('ExperienceServiceInterface')
    private readonly experienceService: ExperienceServiceInterface,
    @Inject('ProductServiceInterface')
    private readonly productService: ProductServiceInterface,
    @Inject('BookingServiceInterface')
    private readonly bookingService: BookingService,
  ) {}

  @Get('/me')
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  async profile(@GetUser() user: AuthPayload) {
    return this.userService.getUserInfo(user.id);
  }

  @Patch('/me')
  @UseGuards(ActiveGuard)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Profile')
  updateProfile(@GetUser() user: AuthPayload, @Body() data: UpdateUserDto) {
    return this.userService.update({ id: user.id }, data, user.id);
  }

  @Patch('/update-password')
  @UseGuards(ActiveGuard)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Password')
  updatePassword(@GetUser() user, @Body() data: UpdatePasswordDto) {
    return this.userService.updatePassword(user.email, data);
  }

  @Post('/set-password')
  @UseGuards(ActiveGuard)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Password')
  setPassword(@GetUser() user, @Body() data: UpdatePasswordDto) {
    return this.userService.setPassword(user.email, data.newPassword);
  }

  @Roles(Role.CUSTOMER)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/addresses')
  getAddresses(@GetUser() user: AuthPayload) {
    return this.userService.getAddresses(user.id);
  }

  @Roles(Role.CUSTOMER)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/addresses/:id')
  getAddress(@Param('id') id: string) {
    return this.userService.getAddress(id);
  }

  @Roles(Role.CUSTOMER)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Address')
  @Post('/addresses')
  @UseGuards(ActiveGuard)
  createAddress(@Body() data: UserAddressDto, @GetUser() user: AuthPayload) {
    return this.userService.createAddress(data, user);
  }

  @Roles(Role.CUSTOMER)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Address')
  @Patch('/addresses/:id')
  @UseGuards(ActiveGuard)
  updateAddress(
    @Param('id') id: string,
    @Body() data: UserAddressDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.userService.updateAddress(id, data, user);
  }

  @Roles(Role.CUSTOMER)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Address')
  @Delete('/addresses/:id')
  @UseGuards(ActiveGuard)
  removeAddress(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.userService.removeAddress(id, user);
  }

  @Roles(Role.CUSTOMER)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @ApiBearerAuth()
  @Get('/wishlist')
  getWishlist(
    @Query() filter: AssetTypeFilterDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.userService.getWishlist(user.id, filter);
  }

  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/attributes')
  getUserRatingAttributes() {
    return this.userService.getUserRatingAttributes();
  }

  @Roles(Role.CUSTOMER)
  @Get('/bookings')
  getBookings(@Query() filter: BookingFilterDto, @GetUser() user: AuthPayload) {
    return this.bookingService.getUserBookings(user.id, filter);
  }

  @Roles(Role.CUSTOMER)
  @ApiBearerAuth()
  @ResponseMessage(BOOKING_MESSAGE.CANCELLED)
  @Patch('/bookings/:id/cancel')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  cancelBooking(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.bookingService.cancelBooking(id, user);
  }

  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:userName')
  getProfile(@Param('userName') userName: string) {
    return this.userService.getProfile(userName);
  }

  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:userId/details')
  getUserDetails(@Param('userId') userId: string) {
    return this.userService.getUserInfo(userId);
  }

  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/training-reviews/:reviewId')
  getTrainingReviewDetails(
    @Param('reviewId') reviewId: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.getTrainingReviewDetails(user, reviewId, false);
  }

  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/experience-reviews/:reviewId')
  getExperienceReviewDetails(
    @Param('reviewId') reviewId: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.experienceService.getExperienceReviewDetails(
      user,
      reviewId,
      false,
    );
  }

  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/product-reviews/:productId')
  getProductReviewDetails(
    @Param('productId') productId: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.getProductReviewDetails(productId, user.id);
  }

  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:userId/ratings')
  getUserRatings(@Param('userId') userId: string) {
    return this.userService.getUserRatings(userId);
  }

  // All User Reviews given by vendors
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:userId/reviews')
  getUserReviews(
    @Query() filter: PaginationFilterDto,
    @Param('userId') userId: string,
  ) {
    return this.userService.getUserReviews(filter, userId);
  }
}
