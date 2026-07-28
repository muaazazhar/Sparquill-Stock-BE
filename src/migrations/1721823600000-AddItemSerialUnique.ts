import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddItemSerialUnique1721823600000 implements MigrationInterface {
  name = 'AddItemSerialUnique1721823600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "UQ_item_serialNo"
      ON "item" ("serialNo")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "UQ_item_serialNo"`);
  }
}
