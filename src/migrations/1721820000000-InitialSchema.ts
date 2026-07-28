import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Baseline schema for NovaFlow.
 * Prefer DB_SYNCHRONIZE=true for local bootstrap, then set false in production
 * and run migrations against Neon/PostgreSQL.
 */
export class InitialSchema1721820000000 implements MigrationInterface {
  name = 'InitialSchema1721820000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "role" (
        "id" SERIAL PRIMARY KEY,
        "role" character varying NOT NULL
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "photo" (
        "id" SERIAL PRIMARY KEY,
        "image" character varying NOT NULL,
        "complaintId" integer
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "organization" (
        "id" SERIAL PRIMARY KEY,
        "name" character varying NOT NULL,
        "email" character varying NOT NULL,
        "bio" character varying NOT NULL,
        "address" character varying NOT NULL,
        "country" character varying NOT NULL,
        "city" character varying NOT NULL,
        "zip" character varying NOT NULL,
        "representativeName" character varying NOT NULL,
        "representativeContactNo" character varying NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "photoId" integer,
        CONSTRAINT "UQ_organization_photo" UNIQUE ("photoId"),
        CONSTRAINT "FK_organization_photo" FOREIGN KEY ("photoId") REFERENCES "photo"("id")
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "department" (
        "id" SERIAL PRIMARY KEY,
        "name" character varying NOT NULL,
        "email" character varying NOT NULL,
        "contactNo" character varying NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "organizationId" integer,
        CONSTRAINT "FK_department_organization" FOREIGN KEY ("organizationId") REFERENCES "organization"("id")
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "user" (
        "id" SERIAL PRIMARY KEY,
        "name" character varying NOT NULL DEFAULT 'Someone',
        "email" character varying NOT NULL,
        "password" character varying NOT NULL,
        "contactNo" character varying NOT NULL,
        "privateEmail" character varying NOT NULL,
        "designation" character varying,
        "education" character varying,
        "companyExperience" character varying,
        "totalExperience" character varying,
        "otp" character varying,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "update_at" TIMESTAMP NOT NULL DEFAULT now(),
        "roleId" integer,
        "organizationId" integer,
        "photoId" integer,
        "departmentId" integer,
        CONSTRAINT "UQ_user_email" UNIQUE ("email"),
        CONSTRAINT "UQ_user_photo" UNIQUE ("photoId"),
        CONSTRAINT "FK_user_role" FOREIGN KEY ("roleId") REFERENCES "role"("id"),
        CONSTRAINT "FK_user_organization" FOREIGN KEY ("organizationId") REFERENCES "organization"("id"),
        CONSTRAINT "FK_user_photo" FOREIGN KEY ("photoId") REFERENCES "photo"("id"),
        CONSTRAINT "FK_user_department" FOREIGN KEY ("departmentId") REFERENCES "department"("id")
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "category" (
        "id" SERIAL PRIMARY KEY,
        "name" character varying NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "parentId" integer,
        "organizationId" integer NOT NULL,
        CONSTRAINT "FK_category_parent" FOREIGN KEY ("parentId") REFERENCES "category"("id"),
        CONSTRAINT "FK_category_organization" FOREIGN KEY ("organizationId") REFERENCES "organization"("id")
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "vendor" (
        "id" SERIAL PRIMARY KEY,
        "name" character varying NOT NULL,
        "contactNo" character varying NOT NULL,
        "created_at" DATE NOT NULL DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "vendor_categories_category" (
        "vendorId" integer NOT NULL,
        "categoryId" integer NOT NULL,
        PRIMARY KEY ("vendorId", "categoryId"),
        CONSTRAINT "FK_vendor_categories_vendor" FOREIGN KEY ("vendorId") REFERENCES "vendor"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_vendor_categories_category" FOREIGN KEY ("categoryId") REFERENCES "category"("id") ON DELETE CASCADE
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "item" (
        "id" SERIAL PRIMARY KEY,
        "name" character varying NOT NULL,
        "serialNo" character varying NOT NULL,
        "description" character varying NOT NULL,
        "price" numeric NOT NULL,
        "currentPrice" numeric NOT NULL DEFAULT 0,
        "depriciatedPrice" numeric NOT NULL DEFAULT 0,
        "depreciationPercentage" character varying NOT NULL DEFAULT '0%',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "assigned_date" date,
        "faulty" boolean NOT NULL DEFAULT false,
        "categoryId" integer,
        "assignedToId" integer,
        "assignedById" integer,
        "vendorId" integer,
        CONSTRAINT "FK_item_category" FOREIGN KEY ("categoryId") REFERENCES "category"("id"),
        CONSTRAINT "FK_item_assigned_to" FOREIGN KEY ("assignedToId") REFERENCES "user"("id"),
        CONSTRAINT "FK_item_assigned_by" FOREIGN KEY ("assignedById") REFERENCES "user"("id"),
        CONSTRAINT "FK_item_vendor" FOREIGN KEY ("vendorId") REFERENCES "vendor"("id")
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "complaint" (
        "id" SERIAL PRIMARY KEY,
        "title" character varying NOT NULL,
        "description" character varying NOT NULL,
        "status" character varying NOT NULL DEFAULT 'Pending',
        "created_at" DATE NOT NULL DEFAULT now(),
        "userId" integer,
        CONSTRAINT "FK_complaint_user" FOREIGN KEY ("userId") REFERENCES "user"("id")
      );
    `);

    await queryRunner.query(`
      ALTER TABLE "photo"
      ADD CONSTRAINT "FK_photo_complaint" FOREIGN KEY ("complaintId") REFERENCES "complaint"("id");
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "request" (
        "id" SERIAL PRIMARY KEY,
        "description" character varying NOT NULL,
        "type" character varying NOT NULL,
        "status" character varying NOT NULL DEFAULT 'Pending',
        "returnStatus" character varying NOT NULL DEFAULT '-',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "itemId" integer,
        "userId" integer,
        CONSTRAINT "FK_request_item" FOREIGN KEY ("itemId") REFERENCES "item"("id"),
        CONSTRAINT "FK_request_user" FOREIGN KEY ("userId") REFERENCES "user"("id")
      );
    `);

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_user_email" ON "user" ("email")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_user_organization" ON "user" ("organizationId")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_user_department" ON "user" ("departmentId")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_complaint_status" ON "complaint" ("status")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_complaint_created" ON "complaint" ("created_at")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_item_serial" ON "item" ("serialNo")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_item_faulty" ON "item" ("faulty")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_request_status" ON "request" ("status")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_request_type" ON "request" ("type")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_department_name" ON "department" ("name")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_department_org" ON "department" ("organizationId")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "request"`);
    await queryRunner.query(
      `ALTER TABLE "photo" DROP CONSTRAINT IF EXISTS "FK_photo_complaint"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "complaint"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "item"`);
    await queryRunner.query(
      `DROP TABLE IF EXISTS "vendor_categories_category"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "vendor"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "category"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "user"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "department"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "organization"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "photo"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "role"`);
  }
}
