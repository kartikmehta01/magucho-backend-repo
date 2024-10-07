import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  SoftRemoveEvent,
} from 'typeorm';
import { ExperienceReview } from '../entities/experience-review.entity';
import { ExperienceRatingStats } from '../entities/experience-rating-stats.entity';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';
import { ReviewType } from '../../../common/types/review.type';
import { Experience } from '../entities/experience.entity';

@EventSubscriber()
export class ExperienceRatingSubscriber
  implements EntitySubscriberInterface<ExperienceReview>
{
  // constructor(
  //   private readonly trainingRatingStatsRepository: TrainingRatingStatsRepository,
  // ) {}

  listenTo() {
    return ExperienceReview;
  }

  async afterInsert(event: InsertEvent<ExperienceReview>) {
    await this.updateRatingStats(event, event.entity);
  }

  // async beforeUpdate(event: UpdateEvent<ExperienceReview>) {
  //   await this.updateRatingStats(event.entity);
  // }

  async afterSoftRemove(event: SoftRemoveEvent<ExperienceReview>) {
    await this.updateRatingStatsOnRemove(event, event.entity);
  }

  private async updateRatingStats(
    event: InsertEvent<ExperienceReview>,
    experienceReview: ExperienceReview,
  ) {
    // Do not update rating stats if experience review is not review type
    if (experienceReview.reviewType !== ReviewType.REVIEW) {
      return;
    }

    const experienceRatingStatsRepository = event.manager.getRepository(
      ExperienceRatingStats,
    );

    const experienceRepository = event.manager.getRepository(Experience);

    const ratingStats = await experienceRatingStatsRepository.find({
      where: { experienceId: experienceReview.experienceId },
    });

    if (
      !ratingStats ||
      ratingStats.length < SCHEMA_VALIDATIONS.ASSET_RATING_ATTR.NUMBER.DTO.MAX
    ) {
      const newRatingStats = experienceReview.experienceRatings.map(
        (rating) => {
          const isAlreadyThere = ratingStats.some(
            (ratingStat) =>
              ratingStat.ratingAttributeId === rating.ratingAttributeId,
          );

          if (!isAlreadyThere) {
            const newRatingStat = new ExperienceRatingStats();

            newRatingStat.experienceId = experienceReview.experienceId;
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
        },
      );

      await experienceRatingStatsRepository.save(newRatingStats);
    } else {
      const newRatingStats = experienceReview.experienceRatings.map(
        (rating) => {
          const oldRatingStat = ratingStats.find(
            (ratingStat) =>
              ratingStat.ratingAttributeId === rating.ratingAttributeId,
          );

          oldRatingStat.sum += rating.value;
          oldRatingStat.count += 1;

          return oldRatingStat;
        },
      );

      await experienceRatingStatsRepository.save(newRatingStats);
    }

    // Update Rating Sum and Total Reviews in Experience Entity
    let aggregateRatingSum = 0;
    let aggregateCount = 0;
    experienceReview.experienceRatings.forEach((rating) => {
      aggregateRatingSum += rating.value;
      aggregateCount += 1;
    });

    // update in parallel promise.all
    await Promise.all([
      experienceRepository.increment(
        { id: experienceReview.experienceId },
        'ratingsSum',
        aggregateRatingSum,
      ),
      experienceRepository.increment(
        { id: experienceReview.experienceId },
        'ratingsCount',
        aggregateCount,
      ),
    ]);

    const experienceRatings = await experienceRepository.findOne({
      where: { id: experienceReview.experienceId },
      select: { id: true, ratingsCount: true, ratingsSum: true },
    });

    await experienceRepository.update(
      { id: experienceReview.experienceId },
      {
        avgRating:
          experienceRatings.ratingsSum / experienceRatings.ratingsCount,
      },
    );
  }

  private async updateRatingStatsOnRemove(
    event: SoftRemoveEvent<ExperienceReview>,
    experienceReview: ExperienceReview,
  ) {
    // Do not update rating stats if experience review is not review type
    if (experienceReview.reviewType !== ReviewType.REVIEW) {
      return;
    }

    const experienceRatingStatsRepository = event.manager.getRepository(
      ExperienceRatingStats,
    );

    const experienceRepository = event.manager.getRepository(Experience);

    const ratingStats = await experienceRatingStatsRepository.find({
      where: { experienceId: experienceReview.experienceId },
    });
    const experience = await experienceRepository.findOne({
      where: { id: experienceReview.experienceId },
      select: { ratingsSum: true, ratingsCount: true, id: true },
    });

    if (ratingStats) {
      let ratingStatsToUpdate: ExperienceRatingStats[] = [];
      let ratingStatsToRemove: ExperienceRatingStats[] = [];

      experienceReview.experienceRatings.forEach((rating) => {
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
        await experienceRatingStatsRepository.remove(ratingStatsToRemove);
      if (ratingStatsToUpdate)
        await experienceRatingStatsRepository.save(ratingStatsToUpdate);
    }

    // Update Rating Sum and Total Reviews in Experience Entity
    let aggregateRatingSum = 0;
    let aggregateCount = 0;
    experienceReview.experienceRatings.forEach((rating) => {
      aggregateRatingSum += rating.value;
      aggregateCount += 1;
    });
    const newRatingsSum = experience.ratingsSum - aggregateRatingSum;
    const newTotalReviews = experience.ratingsCount - aggregateCount;
    await experienceRepository.update(experience.id, {
      ratingsSum: newRatingsSum > 0 ? newRatingsSum : 0,
      ratingsCount: newTotalReviews > 0 ? newTotalReviews : 0,
      avgRating: newTotalReviews > 0 ? newRatingsSum / newTotalReviews : 0,
    });
  }
}
