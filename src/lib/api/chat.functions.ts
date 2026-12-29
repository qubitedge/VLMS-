import { createServerFn } from "@tanstack/react-start";
import { getRequestIP } from "@tanstack/react-start/server";
import { z } from "zod";

import { botKnowledgeBase } from "../bot-knowledge";
import { chatLimitMessage, recentMessages } from "../chat-limits";

const chatInput = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(8000) }))
    .min(1)
    .max(10),
});

/** Asks the VLMS assistant. Runs on the server so the Groq key never reaches the browser. */
export const askAssistant = createServerFn({ method: "POST" })
  .inputValidator(chatInput)
  .handler(async ({ data }) => {
    // VITE_GROQ_API_KEY is the old name, still read so existing deployments keep working
    const apiKey =
      process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY || import.meta.env.VITE_GROQ_API_KEY;
    if (!apiKey) throw new Error("GROQ_API_KEY is not configured");

    // Vercel sets X-Forwarded-For itself, so a visitor cannot fake another address
    const limited = chatLimitMessage(getRequestIP({ xForwardedFor: true }) ?? "unknown");
    if (limited) return { reply: limited };

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [{ role: "system", content: botKnowledgeBase }, ...recentMessages(data.messages)],
        temperature: 0.5,
        max_tokens: 1024,
      }),
    });
    if (!response.ok) throw new Error(`Groq API returned ${response.status}`);

    const result = await response.json();
    const reply: string = result.choices?.[0]?.message?.content || "I'm sorry, I encountered an error.";
    return { reply };
  });
