import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Replace the Campus Cycle example schema with Bayana's coffee-workshop model.
 * This migration intentionally removes the unused demo collections (clinics, time slots,
 * repairs and members). Do not apply it to a database containing data that must be retained.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    -- Old example reservations are not transferable: a time-slot booking has no Bayana session.
    DELETE FROM "bookings";

    -- Remove foreign keys and columns that belonged only to the old booking flow.
    ALTER TABLE "bookings" DROP CONSTRAINT IF EXISTS "bookings_time_slot_id_time_slots_id_fk";
    ALTER TABLE "bookings" DROP CONSTRAINT IF EXISTS "bookings_member_id_members_id_fk";
    ALTER TABLE "bookings" DROP COLUMN IF EXISTS "time_slot_id";
    ALTER TABLE "bookings" DROP COLUMN IF EXISTS "member_id";

    ALTER TABLE "workshops" DROP COLUMN IF EXISTS "day";
    ALTER TABLE "workshops" DROP COLUMN IF EXISTS "start_time";
    ALTER TABLE "workshops" DROP COLUMN IF EXISTS "end_time";
    ALTER TABLE "workshops" DROP COLUMN IF EXISTS "group_size";
    ALTER TABLE "workshops" DROP COLUMN IF EXISTS "latest_end";

    -- Instructor records.
    CREATE TABLE "instructors" (
      "id" serial PRIMARY KEY NOT NULL,
      "name" varchar NOT NULL,
      "slug" varchar NOT NULL,
      "photo_id" integer,
      "biography" varchar NOT NULL,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );
    INSERT INTO "instructors" ("name", "slug", "biography", "updated_at", "created_at")
    VALUES ('Luuk Peeters', 'luuk-peeters', 'Founder of Bayana Café Bar and host of its coffee workshops.', now(), now());
    CREATE UNIQUE INDEX "instructors_slug_idx" ON "instructors" USING btree ("slug");
    CREATE INDEX "instructors_photo_idx" ON "instructors" USING btree ("photo_id");
    ALTER TABLE "instructors" ADD CONSTRAINT "instructors_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

    -- The workshop itself is evergreen; dates and available places belong to sessions.
    ALTER TABLE "workshops" ADD COLUMN "instructor_id" integer NOT NULL DEFAULT 1;
    ALTER TABLE "workshops" ADD COLUMN "duration" varchar NOT NULL DEFAULT '2 hours';
    ALTER TABLE "workshops" ADD COLUMN "location" varchar NOT NULL DEFAULT 'Bayana Café Bar, Ghent';
    ALTER TABLE "workshops" ADD COLUMN "recommended_for" varchar NOT NULL DEFAULT '';
    CREATE TABLE "workshops_learning_outcomes" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "outcome" varchar NOT NULL
    );
    CREATE INDEX "workshops_learning_outcomes_order_idx" ON "workshops_learning_outcomes" USING btree ("_order");
    CREATE INDEX "workshops_learning_outcomes_parent_id_idx" ON "workshops_learning_outcomes" USING btree ("_parent_id");
    ALTER TABLE "workshops_learning_outcomes" ADD CONSTRAINT "workshops_learning_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."workshops"("id") ON DELETE cascade ON UPDATE no action;
    CREATE INDEX "workshops_instructor_idx" ON "workshops" USING btree ("instructor_id");
    ALTER TABLE "workshops" ADD CONSTRAINT "workshops_instructor_id_instructors_id_fk" FOREIGN KEY ("instructor_id") REFERENCES "public"."instructors"("id") ON DELETE restrict ON UPDATE no action;

    CREATE TABLE "workshop_sessions" (
      "id" serial PRIMARY KEY NOT NULL,
      "workshop_id" integer NOT NULL,
      "starts_at" timestamp(3) with time zone NOT NULL,
      "ends_at" timestamp(3) with time zone NOT NULL,
      "capacity" numeric DEFAULT 8 NOT NULL,
      "location" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );
    CREATE INDEX "workshop_sessions_workshop_idx" ON "workshop_sessions" USING btree ("workshop_id");
    CREATE INDEX "workshop_sessions_starts_at_idx" ON "workshop_sessions" USING btree ("starts_at");
    ALTER TABLE "workshop_sessions" ADD CONSTRAINT "workshop_sessions_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE restrict ON UPDATE no action;

    -- Bookings: one person, one workshop session, one reserved place.
    ALTER TABLE "bookings" ADD COLUMN "workshop_session_id" integer NOT NULL;
    ALTER TABLE "bookings" ADD COLUMN "first_name" varchar NOT NULL DEFAULT '';
    ALTER TABLE "bookings" ADD COLUMN "last_name" varchar NOT NULL DEFAULT '';
    CREATE INDEX "bookings_workshop_session_idx" ON "bookings" USING btree ("workshop_session_id");
    ALTER TABLE "bookings" ADD CONSTRAINT "bookings_workshop_session_id_workshop_sessions_id_fk" FOREIGN KEY ("workshop_session_id") REFERENCES "public"."workshop_sessions"("id") ON DELETE restrict ON UPDATE no action;

    -- Blog articles and their many-to-many relation to topics.
    CREATE TABLE "blog_posts" (
      "id" serial PRIMARY KEY NOT NULL,
      "title" varchar NOT NULL,
      "slug" varchar NOT NULL,
      "excerpt" varchar NOT NULL,
      "content" jsonb NOT NULL,
      "image_id" integer,
      "author" varchar DEFAULT 'Bayana Café Bar' NOT NULL,
      "published_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );
    CREATE UNIQUE INDEX "blog_posts_slug_idx" ON "blog_posts" USING btree ("slug");
    CREATE INDEX "blog_posts_image_idx" ON "blog_posts" USING btree ("image_id");
    CREATE INDEX "blog_posts_published_at_idx" ON "blog_posts" USING btree ("published_at");
    ALTER TABLE "blog_posts" ADD CONSTRAINT "blog_posts_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

    CREATE TABLE "blog_posts_rels" (
      "id" serial PRIMARY KEY NOT NULL,
      "order" integer,
      "parent_id" integer NOT NULL,
      "path" varchar NOT NULL,
      "topics_id" integer
    );
    CREATE INDEX "blog_posts_rels_order_idx" ON "blog_posts_rels" USING btree ("order");
    CREATE INDEX "blog_posts_rels_parent_idx" ON "blog_posts_rels" USING btree ("parent_id");
    CREATE INDEX "blog_posts_rels_path_idx" ON "blog_posts_rels" USING btree ("path");
    CREATE INDEX "blog_posts_rels_topics_id_idx" ON "blog_posts_rels" USING btree ("topics_id");
    ALTER TABLE "blog_posts_rels" ADD CONSTRAINT "blog_posts_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."blog_posts"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "blog_posts_rels" ADD CONSTRAINT "blog_posts_rels_topics_fk" FOREIGN KEY ("topics_id") REFERENCES "public"."topics"("id") ON DELETE restrict ON UPDATE no action;

    -- Payload's admin lock relation table must know about the new collections.
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "instructors_id" integer;
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "workshop_sessions_id" integer;
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "blog_posts_id" integer;
    CREATE INDEX "payload_locked_documents_rels_instructors_id_idx" ON "payload_locked_documents_rels" USING btree ("instructors_id");
    CREATE INDEX "payload_locked_documents_rels_workshop_sessions_id_idx" ON "payload_locked_documents_rels" USING btree ("workshop_sessions_id");
    CREATE INDEX "payload_locked_documents_rels_blog_posts_id_idx" ON "payload_locked_documents_rels" USING btree ("blog_posts_id");
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_instructors_fk" FOREIGN KEY ("instructors_id") REFERENCES "public"."instructors"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_workshop_sessions_fk" FOREIGN KEY ("workshop_sessions_id") REFERENCES "public"."workshop_sessions"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_blog_posts_fk" FOREIGN KEY ("blog_posts_id") REFERENCES "public"."blog_posts"("id") ON DELETE cascade ON UPDATE no action;

    -- Remove unused starter-only tables and references. CASCADE removes their old foreign keys.
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "clinics_id" CASCADE;
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "time_slots_id" CASCADE;
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "repairs_id" CASCADE;
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "members_id" CASCADE;
    ALTER TABLE "payload_preferences_rels" DROP COLUMN IF EXISTS "members_id" CASCADE;
    DROP TABLE IF EXISTS "clinics" CASCADE;
    DROP TABLE IF EXISTS "time_slots" CASCADE;
    DROP TABLE IF EXISTS "repairs" CASCADE;
    DROP TABLE IF EXISTS "members_sessions" CASCADE;
    DROP TABLE IF EXISTS "members" CASCADE;
    DROP TYPE IF EXISTS "public"."enum_clinics_day" CASCADE;
    DROP TYPE IF EXISTS "public"."enum_workshops_day" CASCADE;
  `)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // The migration drops starter-only records and is intentionally not reversible. Restore from a
  // database backup if a rollback is required; do not recreate empty Campus Cycle collections.
  throw new Error('The Bayana model migration is irreversible. Restore the database from a backup instead.')
}
