export class RPFailedPaymentPayload {
  payment: {
    entity: FailedPaymentEntity;
  };
  refund: {
    entity: any;
  };
}

export class FailedPaymentEntity {
  id: string;
  entity: string;
  amount: number;
  currency: string;
  status: string;
  order_id: string;
  international: boolean;
  method: string;
  amount_refunded: number;
  refund_status: string;
  captured: boolean;
  description: string;
  card_id: string;
  card: PaymentCard;
  email: string;
  contact: string;
  notes: {
    address: string;
  };
  fee: number;
  tax: number;
  error_code: string;
  error_description: string;
  error_source: string;
  error_step: string;
  error_reason: string;
  acquirer_data: {
    auth_code: string;
  };
  created_at: number;
}

export class PaymentCard {
  id: string;
  entity: string;
  name: string;
  last4: string;
  network: string;
  type: string;
  issuer: string;
  international: boolean;
  emi: boolean;
  sub_type: string;
  token_iin: string;
}
