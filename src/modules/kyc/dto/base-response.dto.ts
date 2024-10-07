export class BaseResponseDto<T> {
  data?: T;
  result?: T;
  statusCode: number;
  message: string;
  success: boolean;
  error?: any;
}
