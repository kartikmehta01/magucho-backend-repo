import { AutoMap } from '@automapper/classes';

export class AssetAverageRatingDto {
  @AutoMap()
  label: string;

  @AutoMap()
  avgValue: number;

  @AutoMap()
  sum: number;

  @AutoMap()
  count: number;
}
