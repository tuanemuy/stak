import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

// Users table
export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey(),
    email: varchar("email", { length: 254 }).notNull().unique(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    name: varchar("name", { length: 100 }).notNull(),
    avatarUrl: text("avatar_url"),
    status: varchar("status", { length: 20 }).notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    emailIdx: index("idx_users_email").on(table.email),
    statusIdx: index("idx_users_status").on(table.status),
  }),
);

// Password reset tokens table
export const passwordResetTokens = pgTable(
  "password_reset_tokens",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    token: varchar("token", { length: 64 }).notNull().unique(),
    expiresAt: timestamp("expires_at").notNull(),
    used: boolean("used").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    tokenIdx: index("idx_password_reset_tokens_token").on(table.token),
    userIdIdx: index("idx_password_reset_tokens_user_id").on(table.userId),
    expiresAtIdx: index("idx_password_reset_tokens_expires_at").on(
      table.expiresAt,
    ),
  }),
);

// Components table
export const components = pgTable(
  "components",
  {
    id: uuid("id").primaryKey(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 100 }).notNull(),
    description: varchar("description", { length: 500 }).notNull().default(""),
    category: varchar("category", { length: 20 }).notNull(),
    tags: jsonb("tags").notNull().default("[]"),
    content: jsonb("content").notNull(),
    status: varchar("status", { length: 20 }).notNull(),
    thumbnailUrl: text("thumbnail_url"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    ownerIdIdx: index("idx_components_owner_id").on(table.ownerId),
    statusIdx: index("idx_components_status").on(table.status),
    categoryIdx: index("idx_components_category").on(table.category),
    createdAtIdx: index("idx_components_created_at").on(table.createdAt),
    updatedAtIdx: index("idx_components_updated_at").on(table.updatedAt),
  }),
);

// Component versions table
export const componentVersions = pgTable(
  "component_versions",
  {
    id: uuid("id").primaryKey(),
    componentId: uuid("component_id")
      .notNull()
      .references(() => components.id, { onDelete: "cascade" }),
    versionNumber: integer("version_number").notNull(),
    content: jsonb("content").notNull(),
    saveType: varchar("save_type", { length: 10 }).notNull(),
    description: text("description"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    componentIdVersionNumberUniq: unique(
      "component_versions_component_id_version_number_key",
    ).on(table.componentId, table.versionNumber),
    componentIdIdx: index("idx_component_versions_component_id").on(
      table.componentId,
      table.versionNumber,
    ),
    saveTypeIdx: index("idx_component_versions_save_type").on(
      table.componentId,
      table.saveType,
      table.createdAt,
    ),
  }),
);

// Projects table
export const projects = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 100 }).notNull(),
    description: varchar("description", { length: 500 }).notNull().default(""),
    status: varchar("status", { length: 20 }).notNull(),
    title: varchar("title", { length: 100 }).notNull().default(""),
    thumbnail: text("thumbnail"),
    favicon: text("favicon"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    ownerIdIdx: index("idx_projects_owner_id").on(table.ownerId),
    statusIdx: index("idx_projects_status").on(table.status),
    createdAtIdx: index("idx_projects_created_at").on(table.createdAt),
    updatedAtIdx: index("idx_projects_updated_at").on(table.updatedAt),
  }),
);

// Pages table
export const pages = pgTable(
  "pages",
  {
    id: uuid("id").primaryKey(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 100 }).notNull(),
    path: varchar("path", { length: 200 }).notNull(),
    content: jsonb("content").notNull(),
    title: varchar("title", { length: 100 }),
    description: varchar("description", { length: 500 }),
    thumbnail: text("thumbnail"),
    // Self-reference requires 'any' type assertion due to TypeScript circular reference limitations
    // This is a known limitation in Drizzle ORM when defining self-referential foreign keys
    // biome-ignore lint/suspicious/noExplicitAny: Required for self-referencing foreign key
    parentPageId: uuid("parent_page_id").references((): any => pages.id, {
      onDelete: "set null",
    }),
    order: integer("order").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate((): Date => new Date()),
  },
  (table) => ({
    projectIdPathUniq: unique("pages_project_id_path_key").on(
      table.projectId,
      table.path,
    ),
    projectIdIdx: index("idx_pages_project_id").on(
      table.projectId,
      table.order,
    ),
    pathIdx: index("idx_pages_path").on(table.projectId, table.path),
    parentPageIdIdx: index("idx_pages_parent_page_id").on(table.parentPageId),
    createdAtIdx: index("idx_pages_created_at").on(table.createdAt),
    updatedAtIdx: index("idx_pages_updated_at").on(table.updatedAt),
  }),
);

// Page versions table
export const pageVersions = pgTable(
  "page_versions",
  {
    id: uuid("id").primaryKey(),
    pageId: uuid("page_id")
      .notNull()
      .references(() => pages.id, { onDelete: "cascade" }),
    versionNumber: integer("version_number").notNull(),
    content: jsonb("content").notNull(),
    saveType: varchar("save_type", { length: 10 }).notNull(),
    description: text("description"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    pageIdVersionNumberUniq: unique(
      "page_versions_page_id_version_number_key",
    ).on(table.pageId, table.versionNumber),
    pageIdIdx: index("idx_page_versions_page_id").on(
      table.pageId,
      table.versionNumber,
    ),
    saveTypeIdx: index("idx_page_versions_save_type").on(
      table.pageId,
      table.saveType,
      table.createdAt,
    ),
  }),
);

// Event outbox table
export const eventOutbox = pgTable(
  "event_outbox",
  {
    id: uuid("id").primaryKey(),
    eventName: varchar("event_name", { length: 100 }).notNull(),
    aggregateId: text("aggregate_id").notNull(),
    payload: jsonb("payload").notNull(),
    occurredOn: timestamp("occurred_on").notNull(),
    processedAt: timestamp("processed_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    processedAtIdx: index("idx_event_outbox_processed_at").on(
      table.processedAt,
    ),
    occurredOnIdx: index("idx_event_outbox_occurred_on").on(table.occurredOn),
  }),
);
