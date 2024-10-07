import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  UseInterceptors,
  Headers,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { MESSAGE, RAZORPAY_SIGNATURE_KEY } from 'src/common/constants';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { GetUser } from 'src/authentication/get-user.decorator';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { CheckoutDto } from './dtos/checkout.dto';
import { OrderServiceInterface } from './interfaces/order.service.interface';
import { CheckAvailabilityDto } from './dtos/checkAvailability.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/types/role';
import { TransactionInterceptor } from 'src/common/interceptors/transaction.interceptor';
import { Public } from 'src/common/decorators/public.decorator';
import { ActiveGuard } from 'src/authentication/active.guard';
import { SecretAuthDto } from 'src/common/dtos/secret-auth.dto';

@ApiTags('Order')
@Controller('order')
export class OrderController {
  constructor(
    @Inject('OrderServiceInterface')
    private readonly orderService: OrderServiceInterface,
  ) {}

  @Roles(Role.CUSTOMER, Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:id/history')
  getOrderHistory(@Param('id') orderId: string, @GetUser() user: AuthPayload) {
    return this.orderService.getOrderHistory(orderId, user);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  @Post('/check-availability')
  @Roles(Role.CUSTOMER, Role.VENDOR, Role.ADMIN)
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  checkAvailabilty(@Body() checkoutOptions: CheckAvailabilityDto) {
    return this.orderService.checkAvailabilty(checkoutOptions);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Order')
  @Post('/checkout')
  @UseGuards(ActiveGuard)
  @Roles(Role.CUSTOMER, Role.VENDOR, Role.ADMIN)
  @UseInterceptors(TransactionInterceptor)
  createCheckout(
    @GetUser() user: AuthPayload,
    @Body() createCheckout: CheckoutDto,
  ) {
    return this.orderService.checkout(user, createCheckout);
  }

  @Public()
  @Post('/order-update')
  @UseInterceptors(TransactionInterceptor)
  updateOrder(@Body() data: any, @Headers() headers) {
    const signature = headers[RAZORPAY_SIGNATURE_KEY];
    return this.orderService.validateAndUpdateOrder(data, signature);
  }

  @Public()
  @Post('/cancel-pending-orders')
  @UseInterceptors(TransactionInterceptor)
  cancelAllPendingOrders(@Body() data: SecretAuthDto) {
    return this.orderService.cancelAllPendingOrders(data);
  }

  @Roles(Role.CUSTOMER, Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Order')
  @Patch('/:id/cancel')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  cancelOrder(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.orderService.cancelOrder(id, user);
  }

  // For razorpay refund testing
  // @Public()
  // @Post('/:id/refund')
  // @UseInterceptors(TransactionInterceptor)
  // refund(@Param('id') id: string, @GetUser() user: AuthPayload) {
  //   return this.orderService.createRefund(id, user);
  // }

  // Testing create booking pdf
  // @Public()
  // @Post('/create-booking-pdf/:bookingId')
  // @UseInterceptors(TransactionInterceptor)
  // createBookingPdf(@Param('bookingId') bookingId: string) {
  //   return this.orderService.createBookingPdf(bookingId, 'card');
  // }
}
