import { BusinessIndustry } from '../../modules/entities';
import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1715940560845 implements MigrationInterface {
  name = 'Public1715940560845';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "business_industries" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying(100) NOT NULL,
                "value" character varying(100) NOT NULL,
                CONSTRAINT "UQ_af68e59cd996cae0fdf96b98566" UNIQUE ("name"),
                CONSTRAINT "UQ_c5e5e894434336bb90363549a72" UNIQUE ("value"),
                CONSTRAINT "PK_ed710d7ec1d21fed52d12d07503" PRIMARY KEY ("id")
            )
        `);

    await queryRunner.manager.save(
      queryRunner.manager.create<BusinessIndustry>(BusinessIndustry, [
        {
          name: 'Automotive',
          value: 'AUTOMOTIVE',
        },
        {
          value: 'OUTDOOR_RECREATION',
          name: 'Outdoor Recreation',
        },
        {
          value: 'ASTRONOMY',
          name: 'Astronomy',
        },
        {
          value: 'ADVENTURE_SPORTS',
          name: 'Adventure Sports',
        },
        {
          value: 'TRAVEL_AND_TOURISM',
          name: 'Travel and Tourism',
        },
        {
          value: 'EDUCATION_AND_TRAINING',
          name: 'Education and Training',
        },
        {
          value: 'EVENT_MANAGEMENT',
          name: 'Event Management',
        },
        {
          value: 'TECHNOLOGY_AND_GADGETS',
          name: 'Technology and Gadgets',
        },
        {
          value: 'FITNESS_AND_WELLNESS',
          name: 'Fitness and Wellness',
        },
        {
          value: 'ART_AND_CREATIVITY',
          name: 'Art and Creativity',
        },
        {
          value: 'FOOD_AND_CULINARY',
          name: 'Food and Culinary',
        },
        {
          value: 'FASHION_AND_APPAREL',
          name: 'Fashion and Apparel',
        },
        {
          value: 'HOME_AND_LIVING',
          name: 'Home and Living',
        },
        {
          value: 'SERVICE_AGGREGATOR',
          name: 'Service Aggregator',
        },
        {
          value: 'IT_SERVICES',
          name: 'IT Services',
        },
        {
          value: 'OTHER',
          name: 'Other',
        },
      ]),
    );
    await queryRunner.query(`
            ALTER TABLE "companies"
            ADD "member_since" TIMESTAMP WITH TIME ZONE
        `);
    await queryRunner.query(`
            ALTER TABLE "users"
            ADD "joining_date" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
        `);
    await queryRunner.query(`
            ALTER TABLE "users"
            ADD "is_vendor" boolean NOT NULL DEFAULT false
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "users" DROP COLUMN "is_vendor"
        `);
    await queryRunner.query(`
            ALTER TABLE "users" DROP COLUMN "joining_date"
        `);
    await queryRunner.query(`
            ALTER TABLE "companies" DROP COLUMN "member_since"
        `);
    await queryRunner.query(`
            DROP TABLE "business_industries"
        `);
  }
}
