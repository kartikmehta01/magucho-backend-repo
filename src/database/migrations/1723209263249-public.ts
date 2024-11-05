import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1723209263249 implements MigrationInterface {
  name = 'Public1723209263249';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "hero_section_images" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "base_path" character varying(200) NOT NULL,
                "file_name" character varying(50) NOT NULL,
                "public_url" character varying(500) NOT NULL,
                "alt" character varying(100),
                CONSTRAINT "PK_baf9f6921b00162e268b6c59f15" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "hero_sections" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "title" character varying(100) NOT NULL,
                "short_description" character varying(500) NOT NULL,
                "button_text" character varying(50) NOT NULL,
                "button_link" character varying(500) NOT NULL,
                "is_active" boolean NOT NULL DEFAULT false,
                "left_image_id" uuid NOT NULL,
                "right_image_id" uuid NOT NULL,
                CONSTRAINT "REL_ee1fa895220a4a04bb6a3abf84" UNIQUE ("left_image_id"),
                CONSTRAINT "REL_81785e13ad626ca75bdb384722" UNIQUE ("right_image_id"),
                CONSTRAINT "PK_452d119271f3b1d7701c4da9c56" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_ee1fa895220a4a04bb6a3abf84" ON "hero_sections" ("left_image_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_81785e13ad626ca75bdb384722" ON "hero_sections" ("right_image_id")
        `);

    await queryRunner.query(`
            ALTER TABLE "hero_section_images"
            ADD CONSTRAINT "FK_d3cb9a596ef6a1c5e4703e0e158" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "hero_section_images"
            ADD CONSTRAINT "FK_c2ba6a42893eb41fd2bcb3d9eca" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "hero_sections"
            ADD CONSTRAINT "FK_6bd3a68980a91631368eff39628" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "hero_sections"
            ADD CONSTRAINT "FK_0b049a50d19a4ccea1dcea04b47" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "hero_sections"
            ADD CONSTRAINT "FK_ee1fa895220a4a04bb6a3abf84d" FOREIGN KEY ("left_image_id") REFERENCES "hero_section_images"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "hero_sections"
            ADD CONSTRAINT "FK_81785e13ad626ca75bdb3847226" FOREIGN KEY ("right_image_id") REFERENCES "hero_section_images"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "hero_sections" DROP CONSTRAINT "FK_81785e13ad626ca75bdb3847226"
        `);
    await queryRunner.query(`
            ALTER TABLE "hero_sections" DROP CONSTRAINT "FK_ee1fa895220a4a04bb6a3abf84d"
        `);
    await queryRunner.query(`
            ALTER TABLE "hero_sections" DROP CONSTRAINT "FK_0b049a50d19a4ccea1dcea04b47"
        `);
    await queryRunner.query(`
            ALTER TABLE "hero_sections" DROP CONSTRAINT "FK_6bd3a68980a91631368eff39628"
        `);
    await queryRunner.query(`
            ALTER TABLE "hero_section_images" DROP CONSTRAINT "FK_c2ba6a42893eb41fd2bcb3d9eca"
        `);
    await queryRunner.query(`
            ALTER TABLE "hero_section_images" DROP CONSTRAINT "FK_d3cb9a596ef6a1c5e4703e0e158"
        `);

    await queryRunner.query(`
            DROP INDEX "public"."IDX_81785e13ad626ca75bdb384722"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_ee1fa895220a4a04bb6a3abf84"
        `);
    await queryRunner.query(`
            DROP TABLE "hero_sections"
        `);
    await queryRunner.query(`
            DROP TABLE "hero_section_images"
        `);
  }
}
