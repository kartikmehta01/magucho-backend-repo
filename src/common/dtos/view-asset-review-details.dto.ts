import { AutoMap } from '@automapper/classes';
import { ViewAssetRatingDto } from './view-asset-rating.dto';
import { ViewAssetReviewDto } from './view-asset-review.dto';
import { ReviewType } from '../types/review.type';

export class ViewAssetReviewDetailsDto {
  @AutoMap()
  id: string;

  @AutoMap()
  review: string;

  @AutoMap()
  reviewType: ReviewType;

  @AutoMap()
  createdAt: Date;

  @AutoMap()
  ratings: ViewAssetRatingDto[];

  @AutoMap()
  childReviews: ViewAssetReviewDto[];
}
