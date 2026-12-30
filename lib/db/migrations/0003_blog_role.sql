ALTER TABLE "users" ADD COLUMN "blog_role" varchar(20);--> statement-breakpoint
-- Keep the seeded demo admin able to run the blog. Grant other blog admins with: pnpm blog:role <email> admin
UPDATE "users" SET "blog_role" = 'admin' WHERE "email" = 'admin@saaslaunchpad.com';
