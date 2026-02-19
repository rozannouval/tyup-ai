import { db } from "@/db";
import { messages } from "@/db/schema";
import { getAuthenticatedUser } from "@/lib/sync-user";
import { eq, asc } from "drizzle-orm";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ chatId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { chatId } = await params;

  const chatMessages = await db.query.messages.findMany({
    where: eq(messages.chatId, chatId),
    orderBy: [asc(messages.createdAt)],
    columns: {
      id: true,
      role: true,
      content: true,
    },
  });

  return Response.json(chatMessages);
}
