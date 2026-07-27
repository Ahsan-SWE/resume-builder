CREATE TABLE "resumes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"title" varchar(160) DEFAULT 'Untitled Resume' NOT NULL,
	"template_key" varchar(50) DEFAULT 'classic' NOT NULL,
	"template_version" integer DEFAULT 1 NOT NULL,
	"locale" varchar(10) DEFAULT 'en' NOT NULL,
	"revision" integer DEFAULT 1 NOT NULL,
	"theme_settings" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "resumes_id_user_unique" UNIQUE("id","user_id"),
	CONSTRAINT "resumes_title_not_blank_check" CHECK (char_length(trim("resumes"."title")) > 0),
	CONSTRAINT "resumes_template_key_check" CHECK ("resumes"."template_key" in ('classic', 'modern', 'minimal', 'professional', 'executive', 'compact', 'elegant', 'technical', 'sidebar', 'creative')),
	CONSTRAINT "resumes_locale_check" CHECK ("resumes"."locale" in ('en', 'bn')),
	CONSTRAINT "resumes_revision_positive_check" CHECK ("resumes"."revision" > 0),
	CONSTRAINT "resumes_template_version_positive_check" CHECK ("resumes"."template_version" > 0)
);
--> statement-breakpoint
CREATE TABLE "resume_basics" (
	"resume_id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"full_name" varchar(160),
	"headline" varchar(200),
	"email" varchar(320),
	"phone" varchar(40),
	"website" text,
	"summary" text,
	"photo_blob_key" text,
	"address_line_1" varchar(200),
	"address_line_2" varchar(200),
	"city" varchar(100),
	"region" varchar(100),
	"postal_code" varchar(30),
	"country" varchar(100),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "resume_sections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"resume_id" uuid NOT NULL,
	"section_key" varchar(50) NOT NULL,
	"custom_label" varchar(100),
	"enabled" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "resume_sections_resume_key_unique" UNIQUE("resume_id","section_key"),
	CONSTRAINT "resume_sections_key_check" CHECK ("resume_sections"."section_key" in ('summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'training', 'languages', 'awards', 'volunteer', 'references', 'links')),
	CONSTRAINT "resume_sections_sort_order_check" CHECK ("resume_sections"."sort_order" >= 0)
);
--> statement-breakpoint
ALTER TABLE "resumes" ADD CONSTRAINT "resumes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "resume_basics" ADD CONSTRAINT "resume_basics_resume_owner_fk" FOREIGN KEY ("resume_id","user_id") REFERENCES "public"."resumes"("id","user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "resume_sections" ADD CONSTRAINT "resume_sections_resume_owner_fk" FOREIGN KEY ("resume_id","user_id") REFERENCES "public"."resumes"("id","user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "resumes_dashboard_idx" ON "resumes" USING btree ("user_id","updated_at");--> statement-breakpoint
CREATE INDEX "resumes_deleted_idx" ON "resumes" USING btree ("user_id","deleted_at");--> statement-breakpoint
CREATE INDEX "resume_basics_user_id_idx" ON "resume_basics" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "resume_sections_resume_sort_idx" ON "resume_sections" USING btree ("user_id","resume_id","sort_order");
