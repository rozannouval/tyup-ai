import { db } from "@/db";
import { users } from "@/db/schema";
import { getAuthenticatedUser } from "@/lib/sync-user";
import { eq } from "drizzle-orm";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  return Response.json({
    id: user.id,
    email: user.email,
    username: user.username,
    displayName: user.displayName,
    imageUrl: user.imageUrl,
    provider: user.provider,
  });
}

export async function PATCH(req: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { displayName } = await req.json();

  await db
    .update(users)
    .set({ displayName, updatedAt: new Date() })
    .where(eq(users.id, user.id));

  return Response.json({ success: true });
}
