import { cookies } from "next/headers";
import { context } from "@/actions/context";
import type { SessionToken, UserId } from "@/core/domain/user/valueObject";

export async function getCurrentUserId(): Promise<UserId | null> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("sessionToken")?.value;

  if (!sessionToken) {
    return null;
  }

  const verifyResult = context.tokenService.verifySessionToken(
    sessionToken as SessionToken,
  );

  if (verifyResult.isErr()) {
    return null;
  }

  return verifyResult.value.userId;
}

export async function requireAuth(): Promise<UserId> {
  const userId = await getCurrentUserId();
  if (!userId) {
    throw new Error("Unauthorized");
  }
  return userId;
}
