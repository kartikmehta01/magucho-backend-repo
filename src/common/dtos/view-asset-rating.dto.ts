import { AutoMap } from '@automapper/classes';

export class ViewAssetRatingDto {
  @AutoMap()
  label: string;

  @AutoMap()
  value: number;
}
