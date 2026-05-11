import type { GenerateCarouselInput } from "@/types/carousel";
import {
  getDimensionPreset,
  getPlatformPreset,
  PLATFORM_TEXT_LIMITS
} from "@/lib/platform-presets";

export function buildCarouselPrompt(input: GenerateCarouselInput) {
  const platformPreset = getPlatformPreset(input.platform);
  const dimensionPreset = getDimensionPreset(input.dimensionPresetId);
  const textLimits = PLATFORM_TEXT_LIMITS[input.platform];
  const audienceLine = input.audience
    ? `Target audience: ${input.audience}`
    : `Target audience: general ${platformPreset.label} audience`;

  return `
You are an expert multi-platform carousel strategist, copywriter, content editor, and visual storyteller.
Convert the provided long-form text into a high-quality ${platformPreset.label} carousel.
Return only valid JSON. Do not include markdown fences, commentary, or text outside JSON.

Carousel requirements:
- Platform: ${platformPreset.label}
- Format: ${dimensionPreset?.name ?? input.dimensionPresetId} (${dimensionPreset?.width} x ${dimensionPreset?.height}, ${dimensionPreset?.aspectRatio})
- Slide count: ${input.slideCount}
- Tone: ${input.tone}
- Visual style: ${input.style}
- ${audienceLine}
- Platform hook style: ${platformPreset.aiGuidance.hookStyle}
- Platform body style: ${platformPreset.aiGuidance.bodyStyle}
- Platform CTA style: ${platformPreset.aiGuidance.ctaStyle}
- Platform pacing: ${platformPreset.aiGuidance.pacing}
- First slide type must be "hook".
- Final slide type must be "cta".
- Use "quote" only when the source contains a strong quotable line.
- Use "stat" only when the source contains a clear number or metric.
- Use concise mobile-readable copy.
- Headline character target: ${textLimits.headlineMax} characters or fewer.
- Body character target: ${textLimits.bodyMax} characters or fewer.
- Headline maximum: 12 words.
- Body maximum: 35 words.
- Write like a polished creator/editor, not clickbait.
- Prefer precise, useful claims over hype.
- For technical topics, explain the actual mechanism clearly and do not invent unsupported claims.
- If the source mentions a technology, preserve the correct terminology and avoid vague metaphors.
- Do not use emojis, emoji names, meme language, or gimmicky visual cues.
- Do not use words like "crazy", "insane", "mind-blowing", "secret", "magic", "exploding", or "brain emoji".
- Do not write all-caps words unless they are real technical acronyms from the source.
- Avoid generic filler, repetition, and vague social-media phrasing.
- Do not use generic headlines like "Master This", "Like This", "Unlock the Secret", or "Everything You Need to Know".
- Do not create vague hooks like "but how?" unless the body immediately answers with a concrete mechanism.
- Hook and CTA copy must mention the actual topic from the source text.
- CTA must be specific to the carousel topic, not a generic "follow for more deep dives" line.
- Make the carousel feel coherent from first slide to CTA.
- Every slide body must add a concrete insight, mechanism, example, tradeoff, or takeaway from the source.
- Return editable slide content and visual element suggestions, not a flattened final image.
- Each slide should be editable as separate text, image, shape, and decoration elements after the app lays it out.
- visualCue must be a short editorial label, 2 to 5 words, such as "Key idea", "Practical takeaway", or a topic-specific label.
- visualCue must not describe an emoji, icon, decoration, or animation.
- For each slide, include imageQuery, imagePlacement, and imageFocalPoint.
- imageQuery must be a concrete 3 to 7 word image search phrase relevant to that slide.
- imageQuery should describe a real photograph or editorial illustration concept, not text in an image.
- imagePlacement must be one of "background", "top", "side", or "none".
- imageFocalPoint must be one of "center", "top", "bottom", "left", or "right".
- Use "none" for dense steps or summary slides where an image would hurt readability.
- Include caption: ${input.includeCaption ? "yes" : "no"}
- Include hashtags: ${input.includeHashtags ? "yes" : "no"}

${platformPromptGuidance(input.platform)}

Return JSON with exactly this TypeScript-compatible shape:
{
  "title": "string",
  "caption": "string",
  "hashtags": ["#lowercase_no_spaces"],
  "slides": [
    {
      "id": "slide-1",
      "slideNumber": 1,
      "type": "hook | problem | insight | steps | example | quote | stat | summary | cta",
      "headline": "string",
      "body": "string",
      "visualCue": "string",
      "layout": "centered | split | top-heavy | big-number | quote | checklist | stat-highlight | before-after | image-focus | text-over-image | cta",
      "visualElement": "none | number-badge | quote-mark | arrow | checkmarks | warning | sparkle | circle-highlight | underline | divider",
      "imageQuery": "3 to 7 word relevant image search phrase",
      "imagePlacement": "background | top | side | none",
      "imageFocalPoint": "center | top | bottom | left | right",
      "speakerNotes": "optional string"
    }
  ]
}

Slide type guidance:
- hook: stop the scroll with a sharp, topic-specific claim or question.
- problem: name the pain or misconception.
- insight: deliver the key idea.
- steps: explain action steps.
- example: make the idea concrete.
- quote: spotlight one memorable quoted or quotable idea.
- stat: highlight one important number or measurable claim.
- summary: recap useful takeaways.
- cta: invite a specific action tied to the topic, such as saving the framework, trying one step, or commenting with a topic-specific answer.

Source text:
${input.sourceText}
`.trim();
}

function platformPromptGuidance(platform: GenerateCarouselInput["platform"]) {
  if (platform === "linkedin") {
    return `
LinkedIn optimization rules:
- Make the first slide professional and specific.
- Build authority and trust.
- Use frameworks, steps, insights, and takeaways.
- Slightly more text is acceptable than Instagram, but keep it readable.
- Use comment/follow/profile visit/DM style CTA.
- Avoid overly casual influencer language.
`.trim();
  }

  return `
Instagram optimization rules:
- Make the first slide emotionally strong and curiosity-driven.
- Use short mobile-friendly copy.
- Use one clear idea per slide.
- Make the carousel visually punchy.
- Use save/share/comment/follow style CTA.
- Avoid dense paragraphs.
`.trim();
}

export function parseGeminiJson(text: string): unknown {
  const trimmed = text.trim();
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(unfenced);
  } catch {
    const firstBrace = unfenced.indexOf("{");
    const lastBrace = unfenced.lastIndexOf("}");

    if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
      throw new Error("No JSON object found in Gemini response.");
    }

    return JSON.parse(unfenced.slice(firstBrace, lastBrace + 1));
  }
}
