import { google } from "@ai-sdk/google";
import { streamText, convertToModelMessages } from "ai";
import { db } from "@/db";
import { chats, messages } from "@/db/schema";
import { getAuthenticatedUser } from "@/lib/sync-user";

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages: chatMessages, chatId } = await req.json();

  const user = await getAuthenticatedUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const systemPrompt = `Anda adalah Tyup.AI, asisten AI profesional. Jawab dengan cerdas dan bersih.`;

  const coreMessages = await convertToModelMessages(chatMessages);

  // 5. Eksekusi Stream
  const result = streamText({
    model: google("gemini-1.5-pro-latest"),
    system: systemPrompt,
    messages: coreMessages,
    onFinish: async ({ text }) => {
      
    },
  });

  return result.toTextStreamResponse();
}
