import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
} from 'typeorm';
import { Experience } from '../../entities';

@EventSubscriber()
export class ExperienceSubscriber
  implements EntitySubscriberInterface<Experience>
{
  listenTo() {
    return Experience;
  }

  async beforeInsert(event: InsertEvent<Experience>) {
    await this.addExperienceSlugBeforeCreate(event, event.entity);
  }

  private async addExperienceSlugBeforeCreate(
    event: InsertEvent<Experience>,
    experience: Experience,
  ) {
    const experienceRepository = event.manager.getRepository(Experience);

    const length = await experienceRepository
      .createQueryBuilder('experience')
      .select('experience.slug')
      .where(`experience.slug ~ '^${experience.slug}(-[0-9]+)?$'`)
      .withDeleted()
      .getCount();

    if (length > 0) {
      experience.slug = `${experience.slug}-${length}`;
    }
  }
}
