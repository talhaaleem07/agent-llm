// backend/llm/fal.js

// Simple fal.ai wrapper using fal.run() — one call, one await, returns image URL.
// Gracefully returns null if the key is missing or credits are exhausted,
// so the rest of the agent continues and blogs are still generated without an image.

import { fal } from "@fal-ai/client";

const FAL_AVAILABLE = !!process.env.FAL_API_KEY;

if (FAL_AVAILABLE) {
  fal.config({
    credentials: process.env.FAL_API_KEY,
  });
}

/**
 * Generate an image from a text prompt using fal-ai/nano-banana-2.
 * Returns null (instead of throwing) when:
 *   - FAL_API_KEY is not set
 *   - fal.ai returns a credits/billing error
 *   - fal.ai returns no image URL for any other reason
 *
 * @param {string} prompt
 * @returns {Promise<string|null>} — the image URL, or null on any failure
 */
export async function generateImage(prompt) {
  if (!FAL_AVAILABLE) {
    console.warn("[fal.ai] FAL_API_KEY not set — skipping image generation.");
    return null;
  }

  try {
    const result = await fal.run("fal-ai/nano-banana-2", {
      input: {
        prompt,
        num_images: 1,
        aspect_ratio: "16:9",
        output_format: "png",
        safety_tolerance: "4",
        resolution: "1K",
        limit_generations: true,
      },
    });

    const imageUrl = result?.data?.images?.[0]?.url;

    if (!imageUrl) {
      console.warn("[fal.ai] No image URL in response — skipping image.");
      return null;
    }

    return imageUrl;
  } catch (err) {
    // Catches credits exhausted, rate limits, network errors, etc.
    // Log it but never throw — the blog must still be generated.
    console.warn("[fal.ai] Image generation failed:", err.message);
    return null;
  }
}