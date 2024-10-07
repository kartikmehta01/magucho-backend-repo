export class RPSuccessOrderPayload {
  payment: {
    entity: SuccessPaymentEntity;
  };
  order: {
    entity: OrderEntity;
  };
  refund: {
    entity: RefundEntity;
  }
}

export class SuccessPaymentEntity {
  id: string;
  entity: string;
  amount: number;
  currency: string;
  status: string;
  order_id: string;
  invoice_id: string;
  international: boolean;
  method: string;
  amount_refunded: number;
  refund_status: string;
  captured: boolean;
  description: string;
  card_id: string;
  bank: string;
  wallet: string;
  vpa: string;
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
    transaction_id: string;
  };
  created_at: number;
  reward: string;
}

export class OrderEntity {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  offer_id: string;
  status: string;
  attempts: number;
  notes: any[];
  created_at: number;
}

export class RefundEntity {
  id: string;
  amount: number;
  batch_id: string;
  created_at: number;
  receipt: string;
  currency: string;
  entity: string;
  notes: {
    bookingNo: string;
  }
  payment_id: string;
  status: string;
  speed_processed: string;
  speed_requested: string;
}
