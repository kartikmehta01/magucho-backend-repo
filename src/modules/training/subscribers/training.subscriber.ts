import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
} from 'typeorm';
import { Training } from '../../entities';

@EventSubscriber()
export class TrainingSubscriber implements EntitySubscriberInterface<Training> {
  listenTo() {
    return Training;
  }

  async beforeInsert(event: InsertEvent<Training>) {
    await this.addTrainingSlugBeforeCreate(event, event.entity);
  }

  private async addTrainingSlugBeforeCreate(
    event: InsertEvent<Training>,
    training: Training,
  ) {
    const trainingRepository = event.manager.getRepository(Training);

    const length = await trainingRepository
      .createQueryBuilder('training')
      .select('training.slug')
      .where(`training.slug ~ '^${training.slug}(-[0-9]+)?$'`)
      .withDeleted()
      .getCount();

    if (length > 0) {
      training.slug = `${training.slug}-${length}`;
    }
  }
}
