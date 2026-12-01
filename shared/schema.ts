import { pgTable, text, varchar, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { extractYouTubeId } from "./youtube";

export const enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  photoConsent: boolean("photo_consent").default(false).notNull(),
  inPersonPreference: boolean("in_person_preference").default(false).notNull(),
  photoData: text("photo_data").array().default([]).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertEnquirySchema = createInsertSchema(enquiries).omit({ id: true, createdAt: true });
export type InsertEnquiry = z.infer<typeof insertEnquirySchema>;
export type Enquiry = typeof enquiries.$inferSelect;

export const treatments = pgTable("treatments_cms", {
  id: varchar("id", { length: 100 }).primaryKey(),
  title: text("title").notNull(),
  shortDescription: text("short_description").notNull(),
  content: text("content").notNull(),
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  images: text("images").array().default([]).notNull(),
  displayOrder: integer("display_order").default(0).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertTreatmentSchema = createInsertSchema(treatments)
  .omit({ updatedAt: true })
  .extend({
    id: z
      .string()
      .min(1, "Slug is required")
      .max(100)
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug may only contain lowercase letters, numbers and hyphens"),
    title: z.string().min(1, "Title is required"),
    images: z.array(z.string()).optional(),
  });
export const updateTreatmentSchema = insertTreatmentSchema.partial().omit({ id: true });
export type InsertTreatment = z.infer<typeof insertTreatmentSchema>;
export type UpdateTreatment = z.infer<typeof updateTreatmentSchema>;
export type Treatment = typeof treatments.$inferSelect;

export const pages = pgTable("pages_cms", {
  id: varchar("id", { length: 100 }).primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  showInNav: boolean("show_in_nav").default(true).notNull(),
  displayOrder: integer("display_order").default(0).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertPageSchema = createInsertSchema(pages)
  .omit({ updatedAt: true })
  .extend({
    id: z
      .string()
      .min(1, "Slug is required")
      .max(100)
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug may only contain lowercase letters, numbers and hyphens"),
    title: z.string().min(1, "Title is required"),
  });
export const updatePageSchema = insertPageSchema.partial().omit({ id: true });
export type InsertPage = z.infer<typeof insertPageSchema>;
export type UpdatePage = z.infer<typeof updatePageSchema>;
export type Page = typeof pages.$inferSelect;

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  author: text("author").notNull(),
  quote: text("quote").notNull(),
  rating: integer("rating").default(5).notNull(),
  visible: boolean("visible").default(true).notNull(),
  displayOrder: integer("display_order").default(0).notNull(),
});

export const insertReviewSchema = createInsertSchema(reviews)
  .omit({ id: true })
  .extend({
    author: z.string().min(1, "Author is required"),
    quote: z.string().min(1, "Review text is required"),
    rating: z.number().int().min(1).max(5).optional(),
  });
export const updateReviewSchema = insertReviewSchema.partial();
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type UpdateReview = z.infer<typeof updateReviewSchema>;
export type Review = typeof reviews.$inferSelect;

export const videos = pgTable("videos", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  youtubeUrl: text("youtube_url").notNull(),
  description: text("description").default("").notNull(),
  visible: boolean("visible").default(true).notNull(),
  displayOrder: integer("display_order").default(0).notNull(),
});

export const insertVideoSchema = createInsertSchema(videos)
  .omit({ id: true })
  .extend({
    title: z.string().min(1, "Title is required"),
    youtubeUrl: z
      .string()
      .min(1, "YouTube link is required")
      .refine((url) => extractYouTubeId(url) !== null, "Must be a valid YouTube link (e.g. https://www.youtube.com/watch?v=...)"),
  });
export const updateVideoSchema = insertVideoSchema.partial();
export type InsertVideo = z.infer<typeof insertVideoSchema>;
export type UpdateVideo = z.infer<typeof updateVideoSchema>;
export type Video = typeof videos.$inferSelect;

export const siteSettings = pgTable("site_settings", {
  key: varchar("key", { length: 255 }).primaryKey(),
  value: text("value").default("").notNull(),
  label: text("label").notNull(),
  group: varchar("group", { length: 100 }).default("general").notNull(),
  fieldType: varchar("field_type", { length: 50 }).default("text").notNull(),
});

export type SiteSetting = typeof siteSettings.$inferSelect;

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
});

export type AdminUser = typeof adminUsers.$inferSelect;

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  username: text("username").notNull(),
  action: text("action").notNull(),
  entity: text("entity"),
  entityId: text("entity_id"),
  details: text("details"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;
