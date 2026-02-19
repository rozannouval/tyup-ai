import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function getAuthenticatedUser() {
  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const existingUser = await db.query.users.findFirst({
    where: eq(users.id, clerkUser.id),
  });

  if (existingUser) return existingUser;

  const email =
    clerkUser.emailAddresses[0]?.emailAddress ?? "no-email";
  const githubUsername =
    clerkUser.externalAccounts?.find((a) => a.provider === "oauth_github")
      ?.username ?? null;

  const provider = githubUsername ? "github" : "google";
  const username =
    provider === "github" ? (githubUsername ?? email) : email;

  const [newUser] = await db
    .insert(users)
    .values({
      id: clerkUser.id,
      email,
      username,
      displayName: clerkUser.fullName || clerkUser.firstName || null,
      imageUrl: clerkUser.imageUrl,
      provider,
    })
    .returning();

  return newUser;
}
