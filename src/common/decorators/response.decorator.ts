import { SetMetadata } from '@nestjs/common';

export const ResponseMessageKey = 'ResponseMessageKey';
export const ResponseMessage = (
  message: string,
  prefix?: string,
  suffix?: string,
) =>
  // SetMetadata(ResponseMessageKey, message);
  SetMetadata(ResponseMessageKey, [prefix, message, suffix].join(' ').trim());
