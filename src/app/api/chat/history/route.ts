import { db } from "@/db";
import { chats, messages } from "@/db/schema";
import { getAuthenticatedUser } from "@/lib/sync-user";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return Response.json([], { status: 200 });

  const userChats = await db.query.chats.findMany({
    where: eq(chats.userId, user.id),
    orderBy: [desc(chats.updatedAt)],
    columns: {
      id: true,
      title: true,
      model: true,
      updatedAt: true,
    },
  });

  return Response.json(userChats);
}

export async function DELETE(req: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { chatId } = await req.json();
  if (!chatId) return new Response("Missing chatId", { status: 400 });

  await db.delete(chats).where(eq(chats.id, chatId));
  return Response.json({ success: true });
}
