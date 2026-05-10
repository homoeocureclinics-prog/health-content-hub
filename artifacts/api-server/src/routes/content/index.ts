import { Router, type IRouter } from "express";
import { eq, sql, gte, avg } from "drizzle-orm";
import { db, contentBundlesTable } from "@workspace/db";
import {
  GenerateContentBody,
  GetContentBundleParams,
  DeleteContentBundleParams,
  RegenerateImageParams,
  GetContentBundleResponse,
  ListContentHistoryResponse,
  GenerateContentResponse,
  RegenerateImageResponse,
  GetContentStatsResponse,
} from "@workspace/api-zod";
import { generateContentBundle, buildBufferJson } from "./generate";
import { openai } from "@workspace/integrations-openai-ai-server";
import { logger } from "../../lib/logger";

const router: IRouter = Router();

// POST /content/generate
router.post("/content/generate", async (req, res): Promise<void> => {
  const parsed = GenerateContentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { topic, clinicName } = parsed.data;

  req.log.info({ topic, clinicName }, "Generating content bundle");

  try {
    const bundle = await generateContentBundle(topic, clinicName);
    const bufferJson = buildBufferJson(topic, bundle.captions, bundle.hashtags);

    const [record] = await db
      .insert(contentBundlesTable)
      .values({
        topic,
        clinicName: clinicName ?? null,
        seoTitle: bundle.seoTitle,
        hashtags: bundle.hashtags,
        videoScript: bundle.videoScript,
        captions: bundle.captions,
        researchItems: bundle.researchItems,
        imageUrl: bundle.imageUrl,
        bufferJson,
      })
      .returning();

    res.json(GenerateContentResponse.parse(record));
  } catch (err) {
    req.log.error({ err }, "Failed to generate content bundle");
    res.status(500).json({ error: "Failed to generate content. Please try again." });
  }
});

// GET /content/history
router.get("/content/history", async (req, res): Promise<void> => {
  const bundles = await db
    .select({
      id: contentBundlesTable.id,
      topic: contentBundlesTable.topic,
      clinicName: contentBundlesTable.clinicName,
      seoTitle: contentBundlesTable.seoTitle,
      imageUrl: contentBundlesTable.imageUrl,
      createdAt: contentBundlesTable.createdAt,
    })
    .from(contentBundlesTable)
    .orderBy(sql`${contentBundlesTable.createdAt} DESC`);

  res.json(ListContentHistoryResponse.parse(bundles));
});

// GET /content/stats
router.get("/content/stats", async (req, res): Promise<void> => {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const [totalResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(contentBundlesTable);

  const [weekResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(contentBundlesTable)
    .where(gte(contentBundlesTable.createdAt, oneWeekAgo));

  res.json(
    GetContentStatsResponse.parse({
      totalBundles: totalResult?.count ?? 0,
      topicsThisWeek: weekResult?.count ?? 0,
      avgHashtags: 7,
      totalPlatforms: 3,
    })
  );
});

// GET /content/:id
router.get("/content/:id", async (req, res): Promise<void> => {
  const params = GetContentBundleParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [bundle] = await db
    .select()
    .from(contentBundlesTable)
    .where(eq(contentBundlesTable.id, params.data.id));

  if (!bundle) {
    res.status(404).json({ error: "Content bundle not found" });
    return;
  }

  res.json(GetContentBundleResponse.parse(bundle));
});

// DELETE /content/:id
router.delete("/content/:id", async (req, res): Promise<void> => {
  const params = DeleteContentBundleParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(contentBundlesTable)
    .where(eq(contentBundlesTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Content bundle not found" });
    return;
  }

  res.sendStatus(204);
});

// POST /content/:id/regenerate-image
router.post("/content/:id/regenerate-image", async (req, res): Promise<void> => {
  const params = RegenerateImageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [bundle] = await db
    .select()
    .from(contentBundlesTable)
    .where(eq(contentBundlesTable.id, params.data.id));

  if (!bundle) {
    res.status(404).json({ error: "Content bundle not found" });
    return;
  }

  req.log.info({ id: params.data.id }, "Regenerating image");

  try {
    const imagePrompt = `Professional medical illustration about ${bundle.topic}, clean clinical style, blue and white tones, modern healthcare aesthetic, photorealistic`;
    const response = await openai.images.generate({
      model: "gpt-image-1",
      prompt: imagePrompt,
      size: "1024x1024",
    });

    const base64 = response.data?.[0]?.b64_json;
    const imageUrl = base64 ? `data:image/png;base64,${base64}` : bundle.imageUrl;

    const [updated] = await db
      .update(contentBundlesTable)
      .set({ imageUrl })
      .where(eq(contentBundlesTable.id, params.data.id))
      .returning();

    res.json(RegenerateImageResponse.parse(updated));
  } catch (err) {
    req.log.error({ err }, "Failed to regenerate image");
    res.status(500).json({ error: "Failed to regenerate image" });
  }
});

export default router;
