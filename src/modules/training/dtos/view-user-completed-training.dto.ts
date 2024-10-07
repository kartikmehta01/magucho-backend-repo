import { AutoMap } from '@automapper/classes';
import { Location } from 'src/common/dtos/location.dto';

export class ViewUserCompletedTrainingDto {
  // This is temporary and might be changed later as needed
  @AutoMap()
  name: string;

  @AutoMap()
  slug: string;

  @AutoMap()
  shortDescription: string;

  @AutoMap()
  categoryId: string;

  @AutoMap()
  companyId: string;

  primaryImagePublicUrl: string;
}
