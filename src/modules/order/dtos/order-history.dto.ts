import { AutoMap } from '@automapper/classes';
import { OrderStatusType } from 'src/common/types/order-status.type';

export class OrderHistoryDto {
  @AutoMap()
  id: string;

  @AutoMap()
  createdAt: Date;

  @AutoMap()
  createdById: string;

  @AutoMap()
  orderId: string;

  @AutoMap()
  pgPaymentId: string;

  @AutoMap()
  status: OrderStatusType;

  // paymentAmount
  @AutoMap()
  paymentAmount: number;

  // paymentMethod
  @AutoMap()
  paymentMethod: string;

  @AutoMap()
  email: string;

  @AutoMap()
  fullName: string;
}
