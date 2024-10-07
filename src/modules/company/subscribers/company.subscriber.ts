import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
} from 'typeorm';
import { Company } from '../../entities';

@EventSubscriber()
export class CompanySubscriber implements EntitySubscriberInterface<Company> {
  listenTo() {
    return Company;
  }

  async beforeInsert(event: InsertEvent<Company>) {
    await this.addCompanySlugBeforeCreate(event, event.entity);
  }

  private async addCompanySlugBeforeCreate(
    event: InsertEvent<Company>,
    company: Company,
  ) {
    const companyRepository = event.manager.getRepository(Company);

    const length = await companyRepository
      .createQueryBuilder('company')
      .select('company.slug')
      .where(`company.slug ~ '^${company.slug}(-[0-9]+)?$'`)
      .withDeleted()
      .getCount();

    if (length > 0) {
      company.slug = `${company.slug}-${length}`;
    }
  }
}
