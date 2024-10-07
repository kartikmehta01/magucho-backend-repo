import { AutoMap } from '@automapper/classes';
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { Role } from 'src/common/types/role';

export class ViewFaqDto {
  // Conditionally exposed
  @ApiProperty()
  @AutoMap()
  @Expose({ groups: [Role.ADMIN, Role.VENDOR] })
  id?: string;

  @ApiProperty()
  @AutoMap()
  title: string;

  @ApiProperty()
  @AutoMap()
  category: string;

  @ApiProperty()
  @AutoMap()
  description: string;
}
