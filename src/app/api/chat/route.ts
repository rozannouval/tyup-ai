import { google } from "@ai-sdk/google";
import { groq } from "@ai-sdk/groq";
import { streamText, convertToModelMessages } from "ai";
import { db } from "@/db";
import { chats, messages as messagesTable } from "@/db/schema";
import { getAuthenticatedUser } from "@/lib/sync-user";
import { getModelById } from "@/lib/models";
import { SYSTEM_PROMPT } from "@/lib/system-prompt";
import { eq } from "drizzle-orm";

export const maxDuration = 60;

function getProviderModel(modelId: string) {
  const model = getModelById(modelId);
  if (!model) return google("gemini-2.0-flash");
  return model.provider === "google" ? google(model.id) : groq(model.id);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      messages: chatMessages,
      chatId,
      modelId,
      isGuest,
    } = body;

    if (!chatMessages || !Array.isArray(chatMessages) || chatMessages.length === 0) {
      return new Response("No messages provided", { status: 400 });
    }

    const selectedModelId = modelId || "gemini-2.0-flash";
    const providerModel = getProviderModel(selectedModelId);

    // Convert UIMessages to model messages for streamText
    let modelMessages;
    try {
      modelMessages = await convertToModelMessages(chatMessages);
    } catch (conversionError) {
      console.error("[Chat API] Message conversion error:", conversionError);
      // Fallback: manually construct model messages from the raw data
      modelMessages = chatMessages.map((msg: { role: string; parts?: Array<{ type: string; text?: string }>; content?: string }) => {
        let textContent = "";
        if (msg.parts) {
          const textPart = msg.parts.find((p: { type: string }) => p.type === "text");
          if (textPart && "text" in textPart) {
            textContent = (textPart as { text: string }).text;
          }
        } else if (typeof msg.content === "string") {
          textContent = msg.content;
        }
        return {
          role: msg.role as "user" | "assistant",
          content: textContent,
        };
      });
    }

    // Guest mode: no DB operations, just stream
    if (isGuest) {
      const result = streamText({
        model: providerModel,
        system: SYSTEM_PROMPT,
        messages: modelMessages,
      });
      return result.toUIMessageStreamResponse();
    }

    // Authenticated mode
    const user = await getAuthenticatedUser();
    if (!user) return new Response("Unauthorized", { status: 401 });

    // Create or get chat
    let activeChatId = chatId;
    if (!activeChatId) {
      // Extract text from the first user message
      let title = "Chat Baru";
      const firstMsg = chatMessages[0];
      if (firstMsg) {
        if (firstMsg.parts) {
          const textPart = firstMsg.parts.find(
            (p: { type: string }) => p.type === "text"
          );
          if (textPart && "text" in textPart) {
            title = (textPart as { text: string }).text.slice(0, 80);
          }
        } else if (typeof firstMsg.content === "string") {
          title = firstMsg.content.slice(0, 80);
        }
      }

      const [newChat] = await db
        .insert(chats)
        .values({
          userId: user.id,
          title,
          model: selectedModelId,
        })
        .returning();
      activeChatId = newChat.id;
    }

    const result = streamText({
      model: providerModel,
      system: SYSTEM_PROMPT,
      messages: modelMessages,
      onFinish: async ({ text }) => {
        try {
          // Save user message + assistant response
          const lastUserMsg = chatMessages[chatMessages.length - 1];
          if (lastUserMsg && lastUserMsg.role === "user") {
            let userContent = "";
            if (lastUserMsg.parts) {
              const textPart = lastUserMsg.parts.find(
                (p: { type: string }) => p.type === "text"
              );
              if (textPart && "text" in textPart) {
                userContent = (textPart as { text: string }).text;
              }
            } else if (typeof lastUserMsg.content === "string") {
              userContent = lastUserMsg.content;
            }
            await db.insert(messagesTable).values([
              {
                chatId: activeChatId!,
                role: "user",
                content: userContent,
              },
              {
                chatId: activeChatId!,
                role: "assistant",
                content: text,
              },
            ]);
          }

          // Update chat timestamp
          await db
            .update(chats)
            .set({ updatedAt: new Date() })
            .where(eq(chats.id, activeChatId!));
        } catch (dbError) {
          console.error("[Chat API] DB save error:", dbError);
        }
      },
    });

    return result.toUIMessageStreamResponse({
      headers: { "X-Chat-Id": activeChatId! },
    });
  } catch (error: any) {
    console.error("[Chat API] Error:", error);

    const errorMessage = error.message || String(error);
    
    // Check for rate limit errors from Google
    if (errorMessage.includes("429") || 
        errorMessage.includes("Quota exceeded") || 
        errorMessage.includes("rate limit") ||
        errorMessage.includes("Resource has been exhausted")) {
      return new Response(
        JSON.stringify({ 
          error: "Rate limit exceeded", 
          details: "Anda telah mencapai batas penggunaan model AI gratis. Silakan coba lagi nanti." 
        }),
        { 
          status: 429, 
          headers: { "Content-Type": "application/json" } 
        }
      );
    }

    return new Response(
      JSON.stringify({ error: "Internal server error", details: errorMessage }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
