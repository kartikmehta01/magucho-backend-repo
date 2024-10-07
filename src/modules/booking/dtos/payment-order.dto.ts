export class PaymentOrder {
  id: string;
  entity: string; //"order"
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string; //"INR"
  receipt: string;
  offer_id?: string;
  status: string; //created
  attempts: number;
  notes: Record<string, string>;
  created_at: number;
}
