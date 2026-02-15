import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function getAuthenticatedUser() {
  const user = await currentUser();

  if (!user) {
    return null;
  }

  const existingUser = await db.query.users.findFirst({
    where: eq(users.id, user.id),
  });

  if (!existingUser) {
    const email = user.emailAddresses[0]?.emailAddress ?? "no-email";

    await db.insert(users).values({
      id: user.id,
      email: email,
      name: user.fullName || user.firstName || "Anonymous",
      imageUrl: user.imageUrl,
    });
  }

  return user;
}
