import { MigrationInterface, QueryRunner } from 'typeorm';

/** NovaFlow is now Sparquill Stock: rename the demo platform admin. "isDemo" stays as it is. */
export class SparquillRename1797552000000 implements MigrationInterface {
  name = 'SparquillRename1797552000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // The hash is for StockAdmin1!, a published read-only demo password; the old one spelled out the old name.
    await queryRunner.query(
      `UPDATE "user" SET "email" = 'admin@stock.sparquill.com', "privateEmail" = 'admin@stock.sparquill.com', "name" = 'Sparquill Stock Admin', "password" = '$2b$10$6JkiRnM7UI0Q7/M7yrSa/.Zgn4TzzU/QJT3MNhosc4jS65SuEdFzS' WHERE "isDemo" AND lower("email") = 'admin@novaflow.app'`,
    );
  }

  public async down(): Promise<void> {
    // Data rename only; nothing to undo in the schema.
  }
}
