import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1720519723868 implements MigrationInterface {
  name = 'Public1720519723868';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "invoice_totals" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "invoice_id" uuid NOT NULL,
                "type" character varying(50) NOT NULL,
                "description" character varying(100) NOT NULL,
                "rate" numeric(5, 4),
                "amount" numeric(15, 4) NOT NULL,
                CONSTRAINT "PK_512e1b2627cacf5c5092e965277" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "refund_totals" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "refund_id" uuid NOT NULL,
                "type" character varying(50) NOT NULL,
                "description" character varying(100) NOT NULL,
                "rate" numeric(5, 4),
                "amount" numeric(15, 4) NOT NULL,
                "biller_id" uuid,
                CONSTRAINT "PK_d67f43705c8eb9d2162d1035459" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            ALTER TABLE "invoice_totals"
            ADD CONSTRAINT "FK_3f21e4e23c9369110c4f6349974" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "refund_totals"
            ADD CONSTRAINT "FK_7d54baba37f9a3e4a7227180f5a" FOREIGN KEY ("refund_id") REFERENCES "refunds"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "refund_totals" DROP CONSTRAINT "FK_7d54baba37f9a3e4a7227180f5a"
        `);
    await queryRunner.query(`
            ALTER TABLE "invoice_totals" DROP CONSTRAINT "FK_3f21e4e23c9369110c4f6349974"
        `);
    await queryRunner.query(`
            DROP TABLE "refund_totals"
        `);
    await queryRunner.query(`
            DROP TABLE "invoice_totals"
        `);
  }
}
