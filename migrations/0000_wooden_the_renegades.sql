CREATE TABLE "bookings" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"court_id" varchar NOT NULL,
	"member_id" varchar NOT NULL,
	"date" text NOT NULL,
	"start_time" text NOT NULL,
	"end_time" text NOT NULL,
	"status" text DEFAULT 'confirmed' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "club_events" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"date" text NOT NULL,
	"time" text,
	"description" text
);
--> statement-breakpoint
CREATE TABLE "club_settings" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"club_name" text NOT NULL,
	"address" text,
	"phone" text,
	"email" text,
	"opening_time" text DEFAULT '06:00' NOT NULL,
	"closing_time" text DEFAULT '22:00' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "courts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"type" text NOT NULL,
	"status" text DEFAULT 'available' NOT NULL,
	"hourly_rate" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "meeting_entries" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"meeting_id" varchar NOT NULL,
	"member_id" varchar NOT NULL,
	"attended" integer DEFAULT 1 NOT NULL,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "members" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"role" text DEFAULT '회원' NOT NULL,
	"phone" text NOT NULL,
	"birth_year" text NOT NULL,
	"points" integer DEFAULT 0 NOT NULL,
	"payment_method" text DEFAULT '자동이체' NOT NULL,
	"unpaid_amount" integer DEFAULT 0 NOT NULL,
	"status" text DEFAULT '납입중' NOT NULL,
	"meeting_group" text
);
--> statement-breakpoint
CREATE TABLE "monthly_meetings" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"year" text NOT NULL,
	"month" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"member_id" varchar,
	"amount" integer NOT NULL,
	"flow" text DEFAULT 'income' NOT NULL,
	"category" text DEFAULT '월회비' NOT NULL,
	"type" text DEFAULT 'membership' NOT NULL,
	"status" text DEFAULT 'paid' NOT NULL,
	"date" text NOT NULL,
	"description" text
);
--> statement-breakpoint
CREATE TABLE "tournament_entries" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tournament_id" varchar NOT NULL,
	"member_id" varchar NOT NULL,
	"division" text DEFAULT '미지정' NOT NULL,
	"is_leader" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tournaments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"year" text NOT NULL,
	"description" text
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" text NOT NULL,
	"password" text NOT NULL,
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
