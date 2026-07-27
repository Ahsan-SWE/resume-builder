import { relations, sql } from "drizzle-orm";

import type { ResumeThemeSettings } from "../resumes/theme";
import {
  bigint,
  boolean,
  check,
  foreignKey,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
};

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 120 }).notNull(),
    email: varchar("email", { length: 320 }).notNull().unique(),
    emailVerified: boolean("email_verified").default(false).notNull(),
    image: text("image"),
    role: varchar("role", { length: 20 }).default("user").notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("users_email_lower_unique").on(sql`lower(${table.email})`),
    check("users_role_check", sql`${table.role} in ('user', 'admin')`),
  ],
);

export const userSessions = pgTable(
  "user_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    token: text("token").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ipAddress: varchar("ip_address", { length: 64 }),
    userAgent: text("user_agent"),
    ...timestamps,
  },
  (table) => [
    index("user_sessions_user_id_idx").on(table.userId),
    index("user_sessions_expires_at_idx").on(table.expiresAt),
  ],
);

export const authAccounts = pgTable(
  "auth_accounts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", {
      withTimezone: true,
    }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", {
      withTimezone: true,
    }),
    scope: text("scope"),
    idToken: text("id_token"),
    password: text("password"),
    ...timestamps,
  },
  (table) => [
    index("auth_accounts_user_id_idx").on(table.userId),
    uniqueIndex("auth_accounts_provider_account_unique").on(
      table.providerId,
      table.accountId,
    ),
  ],
);

export const authVerifications = pgTable(
  "auth_verifications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ...timestamps,
  },
  (table) => [
    index("auth_verifications_identifier_idx").on(table.identifier),
    index("auth_verifications_expires_at_idx").on(table.expiresAt),
  ],
);

export const authRateLimits = pgTable(
  "auth_rate_limits",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    key: text("key").notNull().unique(),
    count: integer("count").notNull(),
    lastRequest: bigint("last_request", { mode: "number" }).notNull(),
  },
  (table) => [index("auth_rate_limits_last_request_idx").on(table.lastRequest)],
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    actorType: varchar("actor_type", { length: 20 }).notNull(),
    action: varchar("action", { length: 80 }).notNull(),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("audit_logs_user_time_idx").on(table.userId, table.createdAt),
    check(
      "audit_logs_actor_type_check",
      sql`${table.actorType} in ('user', 'public', 'system')`,
    ),
  ],
);

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(userSessions),
  accounts: many(authAccounts),
  auditLogs: many(auditLogs),
}));

export const userSessionsRelations = relations(userSessions, ({ one }) => ({
  user: one(users, {
    fields: [userSessions.userId],
    references: [users.id],
  }),
}));

export const authAccountsRelations = relations(authAccounts, ({ one }) => ({
  user: one(users, {
    fields: [authAccounts.userId],
    references: [users.id],
  }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}));

export const resumes = pgTable(
  "resumes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 160 }).default("Untitled Resume").notNull(),
    templateKey: varchar("template_key", { length: 50 }).default("classic").notNull(),
    templateVersion: integer("template_version").default(1).notNull(),
    locale: varchar("locale", { length: 10 }).default("en").notNull(),
    revision: integer("revision").default(1).notNull(),
    themeSettings: jsonb("theme_settings")
      .$type<ResumeThemeSettings>()
      .default({})
      .notNull(),
    ...timestamps,
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    unique("resumes_id_user_unique").on(table.id, table.userId),
    index("resumes_dashboard_idx").on(table.userId, table.updatedAt),
    index("resumes_deleted_idx").on(table.userId, table.deletedAt),
    check("resumes_title_not_blank_check", sql`char_length(trim(${table.title})) > 0`),
    check(
      "resumes_template_key_check",
      sql`${table.templateKey} in ('classic', 'modern', 'minimal', 'professional', 'executive', 'compact', 'elegant', 'technical', 'sidebar', 'creative')`,
    ),
    check("resumes_locale_check", sql`${table.locale} in ('en', 'bn')`),
    check("resumes_revision_positive_check", sql`${table.revision} > 0`),
    check("resumes_template_version_positive_check", sql`${table.templateVersion} > 0`),
  ],
);

export const resumeBasics = pgTable(
  "resume_basics",
  {
    resumeId: uuid("resume_id").primaryKey(),
    userId: uuid("user_id").notNull(),
    fullName: varchar("full_name", { length: 160 }),
    headline: varchar("headline", { length: 200 }),
    email: varchar("email", { length: 320 }),
    phone: varchar("phone", { length: 40 }),
    website: text("website"),
    summary: text("summary"),
    photoBlobKey: text("photo_blob_key"),
    addressLine1: varchar("address_line_1", { length: 200 }),
    addressLine2: varchar("address_line_2", { length: 200 }),
    city: varchar("city", { length: 100 }),
    region: varchar("region", { length: 100 }),
    postalCode: varchar("postal_code", { length: 30 }),
    country: varchar("country", { length: 100 }),
    ...timestamps,
  },
  (table) => [
    foreignKey({
      columns: [table.resumeId, table.userId],
      foreignColumns: [resumes.id, resumes.userId],
      name: "resume_basics_resume_owner_fk",
    }).onDelete("cascade"),
    index("resume_basics_user_id_idx").on(table.userId),
  ],
);

export const resumeSections = pgTable(
  "resume_sections",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").notNull(),
    resumeId: uuid("resume_id").notNull(),
    sectionKey: varchar("section_key", { length: 50 }).notNull(),
    customLabel: varchar("custom_label", { length: 100 }),
    enabled: boolean("enabled").default(true).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    ...timestamps,
  },
  (table) => [
    foreignKey({
      columns: [table.resumeId, table.userId],
      foreignColumns: [resumes.id, resumes.userId],
      name: "resume_sections_resume_owner_fk",
    }).onDelete("cascade"),
    unique("resume_sections_resume_key_unique").on(table.resumeId, table.sectionKey),
    index("resume_sections_resume_sort_idx").on(
      table.userId,
      table.resumeId,
      table.sortOrder,
    ),
    check(
      "resume_sections_key_check",
      sql`${table.sectionKey} in ('summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'training', 'languages', 'awards', 'volunteer', 'references', 'links')`,
    ),
    check("resume_sections_sort_order_check", sql`${table.sortOrder} >= 0`),
  ],
);

export const resumesRelations = relations(resumes, ({ one, many }) => ({
  user: one(users, {
    fields: [resumes.userId],
    references: [users.id],
  }),
  basics: one(resumeBasics),
  sections: many(resumeSections),
}));

export const resumeBasicsRelations = relations(resumeBasics, ({ one }) => ({
  resume: one(resumes, {
    fields: [resumeBasics.resumeId],
    references: [resumes.id],
  }),
}));

export const resumeSectionsRelations = relations(resumeSections, ({ one }) => ({
  resume: one(resumes, {
    fields: [resumeSections.resumeId],
    references: [resumes.id],
  }),
}));

export const authSchema = {
  user: users,
  session: userSessions,
  account: authAccounts,
  verification: authVerifications,
  rateLimit: authRateLimits,
};

export const schema = {
  users,
  userSessions,
  authAccounts,
  authVerifications,
  authRateLimits,
  auditLogs,
  resumes,
  resumeBasics,
  resumeSections,
  usersRelations,
  userSessionsRelations,
  authAccountsRelations,
  auditLogsRelations,
  resumesRelations,
  resumeBasicsRelations,
  resumeSectionsRelations,
};
