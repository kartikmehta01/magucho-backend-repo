import { AutoMap } from '@automapper/classes';
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { ViewImageDto } from 'src/common/dtos/view-image.dto';
import { Role } from 'src/common/types/role';

export class ViewCategoryDto {
  // Conditionally exposed
  @ApiProperty()
  @AutoMap()
  @Expose({ groups: [Role.ADMIN, Role.VENDOR] })
  id?: string;

  @ApiProperty()
  @AutoMap()
  name: string;

  @ApiProperty()
  @AutoMap()
  slug: string;

  @ApiProperty()
  @AutoMap()
  shortDescription: string;

  @ApiProperty()
  @AutoMap()
  description: string;

  @ApiProperty()
  @AutoMap()
  displayPriority: number;

  @ApiProperty()
  @AutoMap()
  popularityIndex: number;

  @ApiProperty()
  @AutoMap(() => ViewImageDto)
  images: ViewImageDto[];
}
