import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1723027019641 implements MigrationInterface {
  name = 'Public1723027019641';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "training_waitlist"
            ADD "mail_status" character varying(50) NOT NULL DEFAULT 'PENDING'
        `);
    await queryRunner.query(`
            ALTER TABLE "training_waitlist"
            ADD "mail_error" character varying
        `);
    await queryRunner.query(`
            ALTER TABLE "training_waitlist"
            ADD "last_waitlist_mail_sent" TIMESTAMP WITH TIME ZONE
        `);
    await queryRunner.query(`
            ALTER TABLE "experience_waitlist"
            ADD "mail_status" character varying(50) NOT NULL DEFAULT 'PENDING'
        `);
    await queryRunner.query(`
            ALTER TABLE "experience_waitlist"
            ADD "mail_error" character varying
        `);
    await queryRunner.query(`
            ALTER TABLE "experience_waitlist"
            ADD "last_waitlist_mail_sent" TIMESTAMP WITH TIME ZONE
        `);

    await queryRunner.query(`
            ALTER TABLE "training_waitlist"
            ADD CONSTRAINT "UQ_55eb0c4b3ad74ba033844ac495f" UNIQUE ("training_slot_id", "user_id")
        `);
    await queryRunner.query(`
            ALTER TABLE "experience_waitlist"
            ADD CONSTRAINT "UQ_f77f814e301735eecb8372c0c43" UNIQUE ("experience_slot_id", "user_id")
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "experience_waitlist" DROP CONSTRAINT "UQ_f77f814e301735eecb8372c0c43"
        `);
    await queryRunner.query(`
            ALTER TABLE "training_waitlist" DROP CONSTRAINT "UQ_55eb0c4b3ad74ba033844ac495f"
        `);

    await queryRunner.query(`
            ALTER TABLE "experience_waitlist" DROP COLUMN "last_waitlist_mail_sent"
        `);
    await queryRunner.query(`
            ALTER TABLE "experience_waitlist" DROP COLUMN "mail_error"
        `);
    await queryRunner.query(`
            ALTER TABLE "experience_waitlist" DROP COLUMN "mail_status"
        `);
    await queryRunner.query(`
            ALTER TABLE "training_waitlist" DROP COLUMN "last_waitlist_mail_sent"
        `);
    await queryRunner.query(`
            ALTER TABLE "training_waitlist" DROP COLUMN "mail_error"
        `);
    await queryRunner.query(`
            ALTER TABLE "training_waitlist" DROP COLUMN "mail_status"
        `);
  }
}
