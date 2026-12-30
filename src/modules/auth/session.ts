import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb } from "../../shared/db/connection.ts";
import { can, type Permission } from "./permissions.ts";
import { createSession, endSession, findSessionUser, SESSION_DAYS, type User } from "./service.ts";

const COOKIE = "petfriend_session";

export const homeFor = (user: Pick<User, "role">) => (user.role === "client" ? "/mi-cuenta" : "/panel");

export const currentUser = cache(async (): Promise<User | undefined> => {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? findSessionUser(getDb(), token) : undefined;
});

export async function requireUser(): Promise<User> {
  return (await currentUser()) ?? redirect("/ingresar");
}

export async function requireClient(): Promise<User> {
  const user = await requireUser();
  return user.role === "client" ? user : redirect("/panel");
}

export async function requirePermission(permission: Permission): Promise<User> {
  const user = await requireUser();
  return can(user.role, permission) ? user : redirect(homeFor(user));
}

export async function startSession(userId: number): Promise<User> {
  const token = createSession(getDb(), userId);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    maxAge: SESSION_DAYS * 86_400,
  });
  return findSessionUser(getDb(), token)!;
}

export async function closeSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) endSession(getDb(), token);
  jar.delete(COOKIE);
}
