import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  SoftRemoveEvent,
} from 'typeorm';
import { ProductReview } from '../entities/product-review.entity';
import { ProductRatingStats } from '../entities/product-rating-stats.entity';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';
import { ReviewType } from '../../../common/types/review.type';
import { Product } from '../entities/product.entity';

@EventSubscriber()
export class ProductRatingSubscriber
  implements EntitySubscriberInterface<ProductReview>
{
  // constructor(
  //   private readonly trainingRatingStatsRepository: TrainingRatingStatsRepository,
  // ) {}

  listenTo() {
    return ProductReview;
  }

  async afterInsert(event: InsertEvent<ProductReview>) {
    await this.updateRatingStats(event, event.entity);
  }

  // async beforeUpdate(event: UpdateEvent<ProductReview>) {
  //   await this.updateRatingStats(event.entity);
  // }

  async afterSoftRemove(event: SoftRemoveEvent<ProductReview>) {
    await this.updateRatingStatsOnRemove(event, event.entity);
  }

  private async updateRatingStats(
    event: InsertEvent<ProductReview>,
    productReview: ProductReview,
  ) {
    // Do not update rating stats if product review is not review type
    if (productReview.reviewType !== ReviewType.REVIEW) {
      return;
    }

    const productRatingStatsRepository =
      event.manager.getRepository(ProductRatingStats);

    const productRepository = event.manager.getRepository(Product);

    const ratingStats = await productRatingStatsRepository.find({
      where: { productId: productReview.productId },
    });

    if (
      !ratingStats ||
      ratingStats.length < SCHEMA_VALIDATIONS.ASSET_RATING_ATTR.NUMBER.DTO.MAX
    ) {
      const newRatingStats = productReview.productRatings.map((rating) => {
        const isAlreadyThere = ratingStats.some(
          (ratingStat) =>
            ratingStat.ratingAttributeId === rating.ratingAttributeId,
        );

        if (!isAlreadyThere) {
          const newRatingStat = new ProductRatingStats();

          newRatingStat.productId = productReview.productId;
          newRatingStat.ratingAttributeId = rating.ratingAttributeId;
          newRatingStat.sum = rating.value;
          newRatingStat.count = 1;

          return newRatingStat;
        } else {
          const oldRatingStat = ratingStats.find(
            (ratingStat) =>
              ratingStat.ratingAttributeId === rating.ratingAttributeId,
          );
          oldRatingStat.sum += rating.value;
          oldRatingStat.count += 1;
          return oldRatingStat;
        }
      });

      await productRatingStatsRepository.save(newRatingStats);
    } else {
      const newRatingStats = productReview.productRatings.map((rating) => {
        const oldRatingStat = ratingStats.find(
          (ratingStat) =>
            ratingStat.ratingAttributeId === rating.ratingAttributeId,
        );

        oldRatingStat.sum += rating.value;
        oldRatingStat.count += 1;

        return oldRatingStat;
      });

      await productRatingStatsRepository.save(newRatingStats);
    }

    // Update Rating Sum and Total Reviews in Product Entity
    let aggregateRatingSum = 0;
    let aggregateCount = 0;
    productReview.productRatings.forEach((rating) => {
      aggregateRatingSum += rating.value;
      aggregateCount += 1;
    });

    // update in parallel promise.all
    await Promise.all([
      await productRepository.increment(
        { id: productReview.productId },
        'ratingsSum',
        aggregateRatingSum,
      ),
      await productRepository.increment(
        { id: productReview.productId },
        'ratingsCount',
        aggregateCount,
      ),
    ]);
  }

  private async updateRatingStatsOnRemove(
    event: SoftRemoveEvent<ProductReview>,
    productReview: ProductReview,
  ) {
    // Do not update rating stats if product review is not review type
    if (productReview.reviewType !== ReviewType.REVIEW) {
      return;
    }

    const productRatingStatsRepository =
      event.manager.getRepository(ProductRatingStats);

    const productRepository = event.manager.getRepository(Product);

    const ratingStats = await productRatingStatsRepository.find({
      where: { productId: productReview.productId },
    });
    const product = await productRepository.findOne({
      where: { id: productReview.productId },
      select: { ratingsSum: true, ratingsCount: true, id: true },
    });

    if (ratingStats) {
      let ratingStatsToUpdate: ProductRatingStats[] = [];
      let ratingStatsToRemove: ProductRatingStats[] = [];

      productReview.productRatings.forEach((rating) => {
        const oldRatingStat = ratingStats.find(
          (ratingStat) =>
            ratingStat.ratingAttributeId === rating.ratingAttributeId,
        );

        oldRatingStat.sum -= rating.value;
        oldRatingStat.count -= 1;

        if (oldRatingStat.count === 0) {
          ratingStatsToRemove.push(oldRatingStat);
        } else {
          ratingStatsToUpdate.push(oldRatingStat);
        }
      });

      if (ratingStatsToRemove)
        await productRatingStatsRepository.remove(ratingStatsToRemove);
      if (ratingStatsToUpdate)
        await productRatingStatsRepository.save(ratingStatsToUpdate);
    }

    // Update Rating Sum and Total Reviews in Product Entity
    let aggregateRatingSum = 0;
    let aggregateCount = 0;
    productReview.productRatings.forEach((rating) => {
      aggregateRatingSum += rating.value;
      aggregateCount += 1;
    });
    const newRatingsSum = product.ratingsSum - aggregateRatingSum;
    const newTotalReviews = product.ratingsCount - aggregateCount;
    await productRepository.update(product.id, {
      ratingsSum: newRatingsSum > 0 ? newRatingsSum : 0,
      ratingsCount: newTotalReviews > 0 ? newTotalReviews : 0,
    });
  }
}
