import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  SoftRemoveEvent,
} from 'typeorm';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';
import { UserReview } from '../entities/user-review.entity';
import { UserRatingStats } from '../entities/user-rating-stats.entity';
import { User } from '../entities/user.entity';

@EventSubscriber()
export class UserRatingSubscriber
  implements EntitySubscriberInterface<UserReview>
{
  // constructor(
  //   private readonly userRatingStatsRepository: UserRatingStatsRepository,
  // ) {}

  listenTo() {
    return UserReview;
  }

  async afterInsert(event: InsertEvent<UserReview>) {
    await this.updateRatingStats(event, event.entity);
  }

  // async beforeUpdate(event: UpdateEvent<UserReview>) {
  //   await this.updateRatingStats(event.entity);
  // }

  async afterSoftRemove(event: SoftRemoveEvent<UserReview>) {
    await this.updateRatingStatsOnRemove(event, event.entity);
  }

  private async updateRatingStats(
    event: InsertEvent<UserReview>,
    userReview: UserReview,
  ) {
    const userRatingStatsRepository =
      event.manager.getRepository(UserRatingStats);

    const userRepository = event.manager.getRepository(User);

    const ratingStats = await userRatingStatsRepository.find({
      where: { userId: userReview.userId },
    });

    if (
      !ratingStats ||
      ratingStats.length < SCHEMA_VALIDATIONS.ASSET_RATING_ATTR.NUMBER.DTO.MAX
    ) {
      const newRatingStats = userReview.userRatings.map((rating) => {
        const isAlreadyThere = ratingStats.some(
          (ratingStat) =>
            ratingStat.ratingAttributeId === rating.ratingAttributeId,
        );

        if (!isAlreadyThere) {
          const newRatingStat = new UserRatingStats();

          newRatingStat.userId = userReview.userId;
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

      await userRatingStatsRepository.save(newRatingStats);
    } else {
      const newRatingStats = userReview.userRatings.map((rating) => {
        const oldRatingStat = ratingStats.find(
          (ratingStat) =>
            ratingStat.ratingAttributeId === rating.ratingAttributeId,
        );

        oldRatingStat.sum += rating.value;
        oldRatingStat.count += 1;

        return oldRatingStat;
      });

      await userRatingStatsRepository.save(newRatingStats);
    }

    // Update Rating Sum and Total Reviews in User Entity
    let aggregateRatingSum = 0;
    let aggregateCount = 0;
    userReview.userRatings.forEach((rating) => {
      aggregateRatingSum += rating.value;
      aggregateCount += 1;
    });

    // update in parallel promise.all
    await Promise.all([
      userRepository.increment(
        { id: userReview.userId },
        'ratingsSum',
        aggregateRatingSum,
      ),
      userRepository.increment(
        { id: userReview.userId },
        'ratingsCount',
        aggregateCount,
      ),
    ]);

    const userRatings = await userRepository.findOne({
      where: { id: userReview.userId },
      select: { id: true, ratingsCount: true, ratingsSum: true },
    });

    await userRepository.update(
      { id: userReview.userId },
      { avgRating: userRatings.ratingsSum / userRatings.ratingsCount },
    );
  }

  private async updateRatingStatsOnRemove(
    event: SoftRemoveEvent<UserReview>,
    userReview: UserReview,
  ) {
    const userRatingStatsRepository =
      event.manager.getRepository(UserRatingStats);

    const userRepository = event.manager.getRepository(User);

    const ratingStats = await userRatingStatsRepository.find({
      where: { userId: userReview.userId },
    });
    const user = await userRepository.findOne({
      where: { id: userReview.userId },
      select: { ratingsSum: true, ratingsCount: true, id: true },
    });

    if (ratingStats) {
      let ratingStatsToUpdate: UserRatingStats[] = [];
      let ratingStatsToRemove: UserRatingStats[] = [];

      userReview.userRatings.forEach((rating) => {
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
        await userRatingStatsRepository.remove(ratingStatsToRemove);
      if (ratingStatsToUpdate)
        await userRatingStatsRepository.save(ratingStatsToUpdate);
    }

    // Update Rating Sum and Total Reviews in User Entity
    let aggregateRatingSum = 0;
    let aggregateCount = 0;
    userReview.userRatings.forEach((rating) => {
      aggregateRatingSum += rating.value;
      aggregateCount += 1;
    });
    const newRatingsSum = user.ratingsSum - aggregateRatingSum;
    const newTotalReviews = user.ratingsCount - aggregateCount;
    await userRepository.update(user.id, {
      ratingsSum: newRatingsSum > 0 ? newRatingsSum : 0,
      ratingsCount: newTotalReviews > 0 ? newTotalReviews : 0,
      avgRating: newTotalReviews > 0 ? newRatingsSum / newTotalReviews : 0,
    });
  }
}
