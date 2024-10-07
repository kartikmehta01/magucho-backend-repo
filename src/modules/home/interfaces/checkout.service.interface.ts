import { CheckoutDto } from '../dtos/checkout.dto';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { CheckAvailabilityDto } from '../dtos/checkAvailability.dto';

export interface ChekoutServiceInterface {
  checkout(user: AuthPayload, data: CheckoutDto);
  checkAvailabilty(data: CheckAvailabilityDto);
  validateAndUpdateOrder(data: any, signature: string);
}
