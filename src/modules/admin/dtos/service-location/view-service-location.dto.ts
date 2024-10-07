import { AutoMap } from '@automapper/classes';
import { ApiProperty } from '@nestjs/swagger';
import { JoiSchema } from 'nestjs-joi';
import * as Joi from 'joi';
import { Location } from 'src/common/dtos/location.dto';
import { Expose } from 'class-transformer';
import { Role } from 'src/common/types/role';

export class ViewServiceLocationDto extends Location {
  @AutoMap()
  @Expose({ groups: [Role.ADMIN, Role.VENDOR] })
  id?: string;

  @AutoMap()
  slug: string;
}
