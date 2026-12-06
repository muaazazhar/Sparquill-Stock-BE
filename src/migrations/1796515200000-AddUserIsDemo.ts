import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserIsDemo1796515200000 implements MigrationInterface {
  name = 'AddUserIsDemo1796515200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "isDemo" boolean NOT NULL DEFAULT false`,
    );
    // Every existing account is seeded showcase data sharing a published password: make all of them read-only.
    await queryRunner.query(`UPDATE "user" SET "isDemo" = true`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user" DROP COLUMN IF EXISTS "isDemo"`,
    );
  }
}
