import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// ─── Auth Schema (Better Auth managed) ────────────────────────────────────────
export { user, session, account, verification } from "./auth-schema";

// ─── User Profiles ─────────────────────────────────────────────────────────────
export const userProfiles = sqliteTable("user_profiles", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  role: text("role").notNull().default("visitor"), // visitor | subscriber | admin
  bio: text("bio"),
  oab: text("oab"), // OAB registration number
  areaOfLaw: text("area_of_law"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

// ─── Contents (Resumos Jurídicos) ──────────────────────────────────────────────
export const contents = sqliteTable("contents", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  summary: text("summary").notNull(),
  body: text("body").notNull(),
  areaOfLaw: text("area_of_law").notNull(), // penal | civil | constitucional | administrativo | trabalho | tributario
  tags: text("tags"), // JSON array
  isPremium: integer("is_premium", { mode: "boolean" }).notNull().default(false),
  authorId: text("author_id").notNull(),
  viewCount: integer("view_count").notNull().default(0),
  publishedAt: integer("published_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

// ─── Jurisprudências ───────────────────────────────────────────────────────────
export const jurisprudences = sqliteTable("jurisprudences", {
  id: text("id").primaryKey(),
  court: text("court").notNull(), // STF | STJ | TJ-SP | TST | etc
  processNumber: text("process_number"),
  rapporteur: text("rapporteur"),
  title: text("title").notNull(),
  ementa: text("ementa").notNull(),
  body: text("body"),
  areaOfLaw: text("area_of_law").notNull(),
  tags: text("tags"), // JSON array
  judgedAt: integer("judged_at", { mode: "timestamp" }),
  sourceUrl: text("source_url"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

// ─── Legal Documents (Modelos de Peças) ────────────────────────────────────────
export const legalDocuments = sqliteTable("legal_documents", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  preview: text("preview"), // partial preview text
  areaOfLaw: text("area_of_law").notNull(),
  documentType: text("document_type").notNull(), // peticao_inicial | recurso | contestacao | etc
  fileKey: text("file_key"), // storage key for .docx
  fileName: text("file_name"),
  priceInCents: integer("price_in_cents").notNull().default(0), // 0 = free
  isPremium: integer("is_premium", { mode: "boolean" }).notNull().default(false),
  downloadCount: integer("download_count").notNull().default(0),
  authorId: text("author_id").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

// ─── Purchases ─────────────────────────────────────────────────────────────────
export const purchases = sqliteTable("purchases", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  documentId: text("document_id").notNull(),
  amountInCents: integer("amount_in_cents").notNull(),
  status: text("status").notNull().default("completed"), // pending | completed | refunded
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

// ─── Favorites ─────────────────────────────────────────────────────────────────
export const favorites = sqliteTable("favorites", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  itemType: text("item_type").notNull(), // content | jurisprudence | legal_document
  itemId: text("item_id").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

// ─── Access Logs ───────────────────────────────────────────────────────────────
export const accessLogs = sqliteTable("access_logs", {
  id: text("id").primaryKey(),
  userId: text("user_id"),
  itemType: text("item_type").notNull(),
  itemId: text("item_id").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});
