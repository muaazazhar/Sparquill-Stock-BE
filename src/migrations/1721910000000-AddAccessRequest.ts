import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAccessRequest1721910000000 implements MigrationInterface {
  name = 'AddAccessRequest1721910000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "access_request" (
        "id" SERIAL PRIMARY KEY,
        "name" character varying NOT NULL,
        "email" character varying NOT NULL,
        "organization" character varying NOT NULL,
        "status" character varying NOT NULL DEFAULT 'Pending',
        "notes" text,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_access_request_status" ON "access_request" ("status")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_access_request_email" ON "access_request" ("email")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_access_request_created_at" ON "access_request" ("created_at")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_access_request_created_at"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_access_request_email"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_access_request_status"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "access_request"`);
  }
}
