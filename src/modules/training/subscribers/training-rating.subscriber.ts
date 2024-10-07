import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  SoftRemoveEvent,
} from 'typeorm';
import { TrainingReview } from '../entities/training-review.entity';
import { TrainingRatingStats } from '../entities/training-rating-stats.entity';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';
import { ReviewType } from '../../../common/types/review.type';
import { Training } from '../entities/training.entity';

@EventSubscriber()
export class TrainingRatingSubscriber
  implements EntitySubscriberInterface<TrainingReview>
{
  // constructor(
  //   private readonly trainingRatingStatsRepository: TrainingRatingStatsRepository,
  // ) {}

  listenTo() {
    return TrainingReview;
  }

  async afterInsert(event: InsertEvent<TrainingReview>) {
    await this.updateRatingStats(event, event.entity);
  }

  // async beforeUpdate(event: UpdateEvent<TrainingReview>) {
  //   await this.updateRatingStats(event.entity);
  // }

  async afterSoftRemove(event: SoftRemoveEvent<TrainingReview>) {
    await this.updateRatingStatsOnRemove(event, event.entity);
  }

  private async updateRatingStats(
    event: InsertEvent<TrainingReview>,
    trainingReview: TrainingReview,
  ) {
    // Do not update rating stats if training review is not review type
    if (trainingReview.reviewType !== ReviewType.REVIEW) {
      return;
    }

    const trainingRatingStatsRepository =
      event.manager.getRepository(TrainingRatingStats);

    const trainingRepository = event.manager.getRepository(Training);

    const ratingStats = await trainingRatingStatsRepository.find({
      where: { trainingId: trainingReview.trainingId },
    });

    if (
      !ratingStats ||
      ratingStats.length < SCHEMA_VALIDATIONS.ASSET_RATING_ATTR.NUMBER.DTO.MAX
    ) {
      const newRatingStats = trainingReview.trainingRatings.map((rating) => {
        const isAlreadyThere = ratingStats.some(
          (ratingStat) =>
            ratingStat.ratingAttributeId === rating.ratingAttributeId,
        );

        if (!isAlreadyThere) {
          const newRatingStat = new TrainingRatingStats();

          newRatingStat.trainingId = trainingReview.trainingId;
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

      await trainingRatingStatsRepository.save(newRatingStats);
    } else {
      const newRatingStats = trainingReview.trainingRatings.map((rating) => {
        const oldRatingStat = ratingStats.find(
          (ratingStat) =>
            ratingStat.ratingAttributeId === rating.ratingAttributeId,
        );

        oldRatingStat.sum += rating.value;
        oldRatingStat.count += 1;

        return oldRatingStat;
      });

      await trainingRatingStatsRepository.save(newRatingStats);
    }

    // Update Rating Sum and Total Reviews in Training Entity
    let aggregateRatingSum = 0;
    let aggregateCount = 0;
    trainingReview.trainingRatings.forEach((rating) => {
      aggregateRatingSum += rating.value;
      aggregateCount += 1;
    });

    // update in parallel promise.all
    await Promise.all([
      trainingRepository.increment(
        { id: trainingReview.trainingId },
        'ratingsSum',
        aggregateRatingSum,
      ),
      trainingRepository.increment(
        { id: trainingReview.trainingId },
        'ratingsCount',
        aggregateCount,
      ),
    ]);

    const trainingRatings = await trainingRepository.findOne({
      where: { id: trainingReview.trainingId },
      select: { id: true, ratingsCount: true, ratingsSum: true },
    });

    await trainingRepository.update(
      { id: trainingReview.trainingId },
      { avgRating: trainingRatings.ratingsSum / trainingRatings.ratingsCount },
    );
  }

  private async updateRatingStatsOnRemove(
    event: SoftRemoveEvent<TrainingReview>,
    trainingReview: TrainingReview,
  ) {
    // Do not update rating stats if training review is not review type
    if (trainingReview.reviewType !== ReviewType.REVIEW) {
      return;
    }

    const trainingRatingStatsRepository =
      event.manager.getRepository(TrainingRatingStats);

    const trainingRepository = event.manager.getRepository(Training);

    const ratingStats = await trainingRatingStatsRepository.find({
      where: { trainingId: trainingReview.trainingId },
    });
    const training = await trainingRepository.findOne({
      where: { id: trainingReview.trainingId },
      select: { ratingsSum: true, ratingsCount: true, id: true },
    });

    if (ratingStats) {
      let ratingStatsToUpdate: TrainingRatingStats[] = [];
      let ratingStatsToRemove: TrainingRatingStats[] = [];

      trainingReview.trainingRatings.forEach((rating) => {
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
        await trainingRatingStatsRepository.remove(ratingStatsToRemove);
      if (ratingStatsToUpdate)
        await trainingRatingStatsRepository.save(ratingStatsToUpdate);
    }

    // Update Rating Sum and Total Reviews in Training Entity
    let aggregateRatingSum = 0;
    let aggregateCount = 0;
    trainingReview.trainingRatings.forEach((rating) => {
      aggregateRatingSum += rating.value;
      aggregateCount += 1;
    });
    const newRatingsSum = training.ratingsSum - aggregateRatingSum;
    const newTotalReviews = training.ratingsCount - aggregateCount;
    await trainingRepository.update(training.id, {
      ratingsSum: newRatingsSum > 0 ? newRatingsSum : 0,
      ratingsCount: newTotalReviews > 0 ? newTotalReviews : 0,
      avgRating: newTotalReviews > 0 ? newRatingsSum / newTotalReviews : 0,
    });
  }
}
