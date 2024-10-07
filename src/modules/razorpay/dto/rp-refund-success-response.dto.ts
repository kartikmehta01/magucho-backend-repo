export class RPRefundSuccessResponseDto {
  id: string;
  entity: string;
  amount: number;
  currency: string;
  payment_id: string;
  notes: any[];
  receipt: string;
  acquirer_data: { arn: string };
  created_at: number;
  batch_id: string;
  status: string;
  speed_processed: string;
  speed_requested: string;
}
