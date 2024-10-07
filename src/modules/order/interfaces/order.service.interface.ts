import { CheckoutDto } from '../dtos/checkout.dto';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { CheckAvailabilityDto } from '../dtos/checkAvailability.dto';
import { SecretAuthDto } from 'src/common/dtos/secret-auth.dto';

export interface OrderServiceInterface {
  getOrderHistory(orderId: string, user: AuthPayload);
  checkout(user: AuthPayload, data: CheckoutDto);
  checkAvailabilty(data: CheckAvailabilityDto);
  validateAndUpdateOrder(data: any, signature: string);
  cancelAllPendingOrders(data: SecretAuthDto);
  cancelOrder(id: string, user: AuthPayload);
  // createBookingPdf(bookingId: string, paymentMethod: string);
}
