import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1722508734177 implements MigrationInterface {
  name = 'Public1722508734177';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "training_waitlist" (
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "training_slot_id" uuid NOT NULL,
                "user_id" uuid NOT NULL,
                CONSTRAINT "UQ_55eb0c4b3ad74ba033844ac495f" UNIQUE ("training_slot_id", "user_id"),
                CONSTRAINT "PK_55eb0c4b3ad74ba033844ac495f" PRIMARY KEY ("training_slot_id", "user_id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_92376e1f721dfedda6e127237e" ON "training_waitlist" ("training_slot_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_8450d5e4817458476c66995987" ON "training_waitlist" ("user_id")
        `);
    await queryRunner.query(`
            CREATE TABLE "experience_waitlist" (
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "experience_slot_id" uuid NOT NULL,
                "user_id" uuid NOT NULL,
                CONSTRAINT "UQ_f77f814e301735eecb8372c0c43" UNIQUE ("experience_slot_id", "user_id"),
                CONSTRAINT "PK_f77f814e301735eecb8372c0c43" PRIMARY KEY ("experience_slot_id", "user_id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_572194a98d7ba508a1a7044272" ON "experience_waitlist" ("experience_slot_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_3aba27cc7a5f77e843c12da2b8" ON "experience_waitlist" ("user_id")
        `);

    await queryRunner.query(`
            ALTER TABLE "training_waitlist"
            ADD CONSTRAINT "FK_92376e1f721dfedda6e127237ee" FOREIGN KEY ("training_slot_id") REFERENCES "training_custom_slots"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "training_waitlist"
            ADD CONSTRAINT "FK_8450d5e4817458476c66995987c" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "experience_waitlist"
            ADD CONSTRAINT "FK_572194a98d7ba508a1a7044272f" FOREIGN KEY ("experience_slot_id") REFERENCES "experience_custom_slots"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "experience_waitlist"
            ADD CONSTRAINT "FK_3aba27cc7a5f77e843c12da2b82" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "experience_waitlist" DROP CONSTRAINT "FK_3aba27cc7a5f77e843c12da2b82"
        `);
    await queryRunner.query(`
            ALTER TABLE "experience_waitlist" DROP CONSTRAINT "FK_572194a98d7ba508a1a7044272f"
        `);
    await queryRunner.query(`
            ALTER TABLE "training_waitlist" DROP CONSTRAINT "FK_8450d5e4817458476c66995987c"
        `);
    await queryRunner.query(`
            ALTER TABLE "training_waitlist" DROP CONSTRAINT "FK_92376e1f721dfedda6e127237ee"
        `);

    await queryRunner.query(`
            DROP INDEX "public"."IDX_3aba27cc7a5f77e843c12da2b8"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_572194a98d7ba508a1a7044272"
        `);
    await queryRunner.query(`
            DROP TABLE "experience_waitlist"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_8450d5e4817458476c66995987"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_92376e1f721dfedda6e127237e"
        `);
    await queryRunner.query(`
            DROP TABLE "training_waitlist"
        `);
  }
}
