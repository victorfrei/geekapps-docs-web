import { anthropic } from "@ai-sdk/anthropic";
import { streamText } from "ai";

const SYSTEM_PROMPTS: Record<string, string> = {
  "fix-grammar":
    "Fix the spelling and grammar in the following text. Return only the corrected text, no explanations.",
  "make-longer":
    "Expand and extend the following text to make it longer and more detailed. Return only the expanded text.",
  "make-shorter":
    "Shorten and condense the following text while keeping the key points. Return only the shortened text.",
  simplify:
    "Simplify the following text to make it easier to understand. Use plain language. Return only the simplified text.",
  improve:
    "Improve the quality, clarity and readability of the following text. Return only the improved text.",
  emojify:
    "Add relevant emojis to the following text to make it more expressive. Return only the text with emojis.",
  continue:
    "Continue writing the following text naturally, maintaining the same style and tone. Return only the continuation.",
  summarize:
    "Write a concise summary of the following text. Return only the summary.",
  "tone-casual":
    "Rewrite the following text in a casual, conversational tone. Return only the rewritten text.",
  "tone-professional":
    "Rewrite the following text in a professional, formal tone. Return only the rewritten text.",
  "tone-confident":
    "Rewrite the following text in a confident, assertive tone. Return only the rewritten text.",
  "tone-friendly":
    "Rewrite the following text in a friendly, warm tone. Return only the rewritten text.",
  custom:
    "You are a helpful writing assistant. Follow the user's instructions precisely and return only the result, no explanations.",
};

export async function POST(req: Request) {
  const { prompt: blockContent, action, customPrompt } = await req.json();

  const system = SYSTEM_PROMPTS[action] ?? SYSTEM_PROMPTS.custom;
  const userPrompt =
    action === "custom"
      ? `${customPrompt}\n\nContent:\n${blockContent}`
      : blockContent;

  const result = streamText({
    model: anthropic("claude-haiku-4-5"),
    system,
    prompt: userPrompt,
    maxOutputTokens: 50,
  });

  return result.toTextStreamResponse();
}
