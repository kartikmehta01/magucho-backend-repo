import { AutoMap } from '@automapper/classes';

export class ViewAssetAttributeDto {
  @AutoMap()
  id: string;

  @AutoMap()
  name: string;

  @AutoMap()
  label: string;
}
