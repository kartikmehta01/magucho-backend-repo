import { ApiPropertyOptional } from '@nestjs/swagger';
import { SecretAuthDto } from 'src/common/dtos/secret-auth.dto';

export class BookingData extends SecretAuthDto {
  @ApiPropertyOptional()
  bookingNumber?: string;
}
