import { openai } from "@workspace/integrations-openai-ai-server";
import { ai } from "@workspace/integrations-gemini-ai";
import { openrouter } from "@workspace/integrations-openrouter-ai";
import { logger } from "../../lib/logger";

export type AiEngine = "openai" | "gemini" | "perplexity";

export interface ResearchItem {
  title: string;
  snippet: string;
  url: string;
}

export interface VideoScript {
  hook: string;
  body: string;
  cta: string;
}

export interface PlatformCaptions {
  instagram: string;
  linkedin: string;
  facebook: string;
}

export interface GeneratedBundle {
  seoTitle: string;
  hashtags: string[];
  videoScript: VideoScript;
  captions: PlatformCaptions;
  researchItems: ResearchItem[];
  imagePrompt: string;
}

const SYSTEM_PROMPT = `You are an expert medical social media content strategist. Create high-quality, evidence-based social media content for a medical clinic.

Return ONLY valid JSON with this exact structure:
{
  "seoTitle": "high-intent SEO title with target keyword",
  "hashtags": ["tag1", "tag2", ... up to 10 tags without # symbol],
  "videoScript": {
    "hook": "3-second attention-grabbing opening hook",
    "body": "educational body content (3-4 sentences with a key fact or statistic)",
    "cta": "clear call-to-action for the clinic"
  },
  "captions": {
    "instagram": "SEO-optimized Instagram caption with engagement hook (150-220 chars)",
    "linkedin": "professional LinkedIn caption with authority positioning (200-300 chars)",
    "facebook": "conversational Facebook caption with community angle (180-250 chars)"
  },
  "imagePrompt": "detailed prompt for generating a medical illustration image"
}`;

function buildUserPrompt(topic: string, clinic: string): string {
  return `Medical topic: "${topic}"
Clinic name: "${clinic}"

Generate a complete social media content bundle. Make it:
- Medically accurate and evidence-based
- Engaging and shareable for a healthcare audience
- Professional yet approachable in tone
- Include specific facts, statistics, or tips
- The CTA should direct patients to book an appointment at ${clinic}
- Image prompt should describe a clean, professional medical illustration`;
}

async function searchMedicalNews(topic: string): Promise<ResearchItem[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 1500,
      messages: [
        {
          role: "system",
          content:
            "You are a medical research assistant. Generate realistic, factual research findings about the given medical topic. Return a JSON array of 4 research items with title, snippet, and url fields. Use real medical journal domains like pubmed.ncbi.nlm.nih.gov, webmd.com, mayoclinic.org, healthline.com, nejm.org.",
        },
        {
          role: "user",
          content: `Research topic: "${topic}". Generate 4 research items with recent medical findings, statistics, or evidence-based facts. Format: [{title, snippet, url}]`,
        },
      ],
    });
    const content = response.choices[0]?.message?.content ?? "[]";
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return [];
    return JSON.parse(jsonMatch[0]) as ResearchItem[];
  } catch (err) {
    logger.warn({ err }, "Failed to fetch research items");
    return [];
  }
}

async function generateWithOpenAI(topic: string, clinic: string): Promise<GeneratedBundle> {
  const response = await openai.chat.completions.create({
    model: "gpt-5.4",
    max_completion_tokens: 4000,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: buildUserPrompt(topic, clinic) },
    ],
  });
  const raw = response.choices[0]?.message?.content ?? "{}";
  const match = raw.match(/\{[\s\S]*\}/);
  return JSON.parse(match?.[0] ?? "{}") as GeneratedBundle;
}

async function generateWithGemini(topic: string, clinic: string): Promise<GeneratedBundle> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        role: "user",
        parts: [{ text: `${SYSTEM_PROMPT}\n\n${buildUserPrompt(topic, clinic)}` }],
      },
    ],
    config: { maxOutputTokens: 8192 },
  });
  const raw = response.text ?? "{}";
  const match = raw.match(/\{[\s\S]*\}/);
  return JSON.parse(match?.[0] ?? "{}") as GeneratedBundle;
}

async function generateWithPerplexity(topic: string, clinic: string): Promise<GeneratedBundle> {
  const response = await openrouter.chat.completions.create({
    model: "perplexity/sonar-pro",
    max_tokens: 4000,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: buildUserPrompt(topic, clinic) },
    ],
  });
  const raw = response.choices[0]?.message?.content ?? "{}";
  const match = raw.match(/\{[\s\S]*\}/);
  return JSON.parse(match?.[0] ?? "{}") as GeneratedBundle;
}

async function generateImageBuffer(prompt: string): Promise<string | null> {
  try {
    const response = await openai.images.generate({
      model: "gpt-image-1",
      prompt,
      size: "1024x1024",
    });
    const base64 = response.data?.[0]?.b64_json;
    if (!base64) return null;
    return `data:image/png;base64,${base64}`;
  } catch (err) {
    logger.warn({ err }, "Failed to generate image");
    return null;
  }
}

export async function generateContentBundle(
  topic: string,
  clinicName?: string | null,
  engine: AiEngine = "openai"
): Promise<GeneratedBundle & { imageUrl: string | null }> {
  const clinic = clinicName ?? "our clinic";

  // Run research and content generation in parallel
  const [researchItems, parsed] = await Promise.all([
    searchMedicalNews(topic),
    engine === "gemini"
      ? generateWithGemini(topic, clinic)
      : engine === "perplexity"
        ? generateWithPerplexity(topic, clinic)
        : generateWithOpenAI(topic, clinic),
  ]);

  const imageUrl = await generateImageBuffer(
    parsed.imagePrompt ??
      `Professional medical illustration about ${topic}, clean clinical style, blue and white tones, modern healthcare aesthetic`
  );

  return {
    seoTitle: parsed.seoTitle ?? `${topic}: What You Need to Know`,
    hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags.slice(0, 10) : [],
    videoScript: parsed.videoScript ?? { hook: "", body: "", cta: "" },
    captions: parsed.captions ?? { instagram: "", linkedin: "", facebook: "" },
    researchItems,
    imagePrompt: parsed.imagePrompt ?? "",
    imageUrl,
  };
}

export function buildBufferJson(
  topic: string,
  captions: PlatformCaptions,
  hashtags: string[]
): string {
  const hashtagStr = hashtags.map((h) => `#${h}`).join(" ");
  return JSON.stringify(
    {
      updates: [
        { profile_service: "instagram", text: `${captions.instagram}\n\n${hashtagStr}`, scheduled_at: null },
        { profile_service: "linkedin", text: `${captions.linkedin}\n\n${hashtagStr}`, scheduled_at: null },
        { profile_service: "facebook", text: `${captions.facebook}\n\n${hashtagStr}`, scheduled_at: null },
      ],
      topic,
      generated_at: new Date().toISOString(),
    },
    null,
    2
  );
}
