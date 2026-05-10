import { pgTable, serial, text, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const contentBundlesTable = pgTable("content_bundles", {
  id: serial("id").primaryKey(),
  topic: text("topic").notNull(),
  clinicName: text("clinic_name"),
  seoTitle: text("seo_title").notNull(),
  hashtags: jsonb("hashtags").notNull().$type<string[]>(),
  videoScript: jsonb("video_script").notNull().$type<{
    hook: string;
    body: string;
    cta: string;
  }>(),
  captions: jsonb("captions").notNull().$type<{
    instagram: string;
    linkedin: string;
    facebook: string;
  }>(),
  researchItems: jsonb("research_items").notNull().$type<
    { title: string; snippet: string; url: string }[]
  >(),
  imageUrl: text("image_url"),
  bufferJson: text("buffer_json").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertContentBundleSchema = createInsertSchema(
  contentBundlesTable
).omit({ id: true, createdAt: true });

export type InsertContentBundle = z.infer<typeof insertContentBundleSchema>;
export type ContentBundle = typeof contentBundlesTable.$inferSelect;
