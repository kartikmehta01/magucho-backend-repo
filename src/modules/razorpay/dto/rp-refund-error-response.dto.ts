import { RefundStatusType } from 'src/common/types/refund-status.type';

export class RPRefundErrorResponseDto {
  statusCode: number;
  status: RefundStatusType;
  error: RefundError;
}

export class RefundError {
  code: string;
  description: string;
  source: string;
  step: string;
  reason: string;
  metadata: any;
}
