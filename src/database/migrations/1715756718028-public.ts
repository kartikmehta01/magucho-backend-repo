import { MigrationInterface, QueryRunner } from "typeorm";

export class Public1715756718028 implements MigrationInterface {
    name = 'Public1715756718028'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "booking_refund_policy" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "booking_id" uuid NOT NULL,
                "value" smallint NOT NULL,
                "days" smallint NOT NULL,
                "hours" smallint NOT NULL,
                "order" smallint NOT NULL,
                CONSTRAINT "PK_a03098f3072a94c3a2e852b1122" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_refund_policy"
            ADD CONSTRAINT "FK_a0334057be4e192050595672b1f" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "booking_refund_policy" DROP CONSTRAINT "FK_a0334057be4e192050595672b1f"
        `);
        await queryRunner.query(`
            DROP TABLE "booking_refund_policy"
        `);
    }

}
