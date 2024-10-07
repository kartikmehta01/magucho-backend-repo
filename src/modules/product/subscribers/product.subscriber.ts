import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
} from 'typeorm';
import { Product } from '../../entities';

@EventSubscriber()
export class ProductSubscriber implements EntitySubscriberInterface<Product> {
  listenTo() {
    return Product;
  }

  async beforeInsert(event: InsertEvent<Product>) {
    await this.addProductSlugBeforeCreate(event, event.entity);
  }

  private async addProductSlugBeforeCreate(
    event: InsertEvent<Product>,
    product: Product,
  ) {
    const productRepository = event.manager.getRepository(Product);

    const length = await productRepository
      .createQueryBuilder('product')
      .select('product.slug')
      .where(`product.slug ~ '^${product.slug}(-[0-9]+)?$'`)
      .withDeleted()
      .getCount();

    if (length > 0) {
      product.slug = `${product.slug}-${length}`;
    }
  }
}
