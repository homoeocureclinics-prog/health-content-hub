import { Router, type IRouter } from "express";
import { eq, sql, gte } from "drizzle-orm";
import { db, contentBundlesTable } from "@workspace/db";
import {
  GenerateContentBody,
  GetContentBundleParams,
  DeleteContentBundleParams,
  RegenerateImageParams,
  RegenerateCaptionsParams,
  RegenerateCaptionsBody,
  GetContentBundleResponse,
  ListContentHistoryResponse,
  GenerateContentResponse,
  RegenerateImageResponse,
  RegenerateCaptionsResponse,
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

  const { topic, clinicName, aiEngine } = parsed.data;

  req.log.info({ topic, clinicName, aiEngine }, "Generating content bundle");

  try {
    const bundle = await generateContentBundle(topic, clinicName, aiEngine ?? "openai");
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

// POST /content/:id/regenerate-captions
router.post("/content/:id/regenerate-captions", async (req, res): Promise<void> => {
  const params = RegenerateCaptionsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = RegenerateCaptionsBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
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

  const { platform, tone } = body.data;
  req.log.info({ id: params.data.id, platform, tone }, "Regenerating captions");

  const toneDescriptions: Record<string, string> = {
    professional: "authoritative, evidence-based, clinical and polished — suitable for healthcare professionals and educated patients",
    casual: "friendly, conversational, warm and relatable — like a knowledgeable friend giving advice",
    urgent: "action-oriented, time-sensitive, compelling — creates a sense of importance and motivates immediate action",
  };

  const platformGuidelines: Record<string, string> = {
    instagram: "Instagram caption (150-220 characters, engagement hook, visual-first)",
    linkedin: "LinkedIn caption (200-300 characters, authority positioning, professional network)",
    facebook: "Facebook caption (180-250 characters, community angle, conversational)",
  };

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 500,
      messages: [
        {
          role: "system",
          content: `You are an expert medical social media content writer. Rewrite a single platform caption with a specific tone. Return ONLY the caption text — no quotes, no labels, no extra commentary.`,
        },
        {
          role: "user",
          content: `Topic: "${bundle.topic}"
Clinic: "${bundle.clinicName ?? "our clinic"}"
Platform: ${platformGuidelines[platform]}
Tone: ${toneDescriptions[tone]}
Current caption: "${(bundle.captions as Record<string, string>)[platform]}"

Rewrite this caption for the ${platform} platform with a ${tone} tone. Keep it medically accurate. Return only the caption text.`,
        },
      ],
    });

    const currentCaptions = bundle.captions as { instagram: string; linkedin: string; facebook: string };
    const newCaption = response.choices[0]?.message?.content?.trim() ?? currentCaptions[platform];

    const updatedCaptions: { instagram: string; linkedin: string; facebook: string } = {
      ...currentCaptions,
      [platform]: newCaption,
    };

    const newBufferJson = buildBufferJson(
      bundle.topic,
      updatedCaptions,
      bundle.hashtags as string[]
    );

    const [updated] = await db
      .update(contentBundlesTable)
      .set({ captions: updatedCaptions, bufferJson: newBufferJson })
      .where(eq(contentBundlesTable.id, params.data.id))
      .returning();

    res.json(RegenerateCaptionsResponse.parse(updated));
  } catch (err) {
    req.log.error({ err }, "Failed to regenerate captions");
    res.status(500).json({ error: "Failed to regenerate captions. Please try again." });
  }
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
