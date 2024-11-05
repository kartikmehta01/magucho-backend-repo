import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1720796294278 implements MigrationInterface {
  name = 'Public1720796294278';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "schedular_process" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "process_number" character varying(50) NOT NULL,
                "process_type" character varying(50) NOT NULL,
                "process_status" character varying(50) NOT NULL,
                "process_description" character varying(250) NOT NULL,
                "process_details" jsonb NOT NULL DEFAULT '{}',
                "error" character varying(250),
                "error_details" jsonb NOT NULL DEFAULT '{}',
                CONSTRAINT "UQ_d6b1fac0b6038ac571b23bee3e6" UNIQUE ("process_number"),
                CONSTRAINT "PK_a50799e8373d2ca7d57c0d15fe1" PRIMARY KEY ("id")
            )
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP TABLE "schedular_process"
        `);
  }
}
