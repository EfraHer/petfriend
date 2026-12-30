import { z } from "zod";
import { type Db, isUniqueViolation, one, run } from "../../shared/db/connection.ts";
import { AppError } from "../../shared/errors.ts";
import { currentTermsHash } from "../legal/service.ts";
import { hashPassword, hashToken, newToken, verifyPassword } from "./password.ts";
import type { Role } from "./permissions.ts";

export type User = { id: number; name: string; email: string; phone: string; role: Role };

export const SESSION_DAYS = 7;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre completo.").max(80),
  email: z.string().trim().toLowerCase().pipe(z.email("Escribe un correo válido.")),
  phone: z
    .string()
    .transform((value) => value.replace(/\D/g, ""))
    .pipe(z.string().length(10, "El teléfono debe tener 10 dígitos.")),
});

const password = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres.")
  .max(128, "La contraseña es demasiado larga.");

const terms = z.literal("on", "Para continuar, acepta los términos y condiciones.");

export const registerSchema = contactSchema.extend({ password, terms });
export const activateSchema = z.object({
  email: contactSchema.shape.email,
  code: z.string().trim().toUpperCase().min(1, "Escribe el código que te dio recepción."),
  password,
  terms,
});

export function register(db: Db, input: z.infer<typeof registerSchema>): number {
  try {
    return run(
      db,
      `INSERT INTO users (name, email, phone, role, password_hash, terms_accepted_at, terms_hash)
       VALUES (?, ?, ?, 'client', ?, CURRENT_TIMESTAMP, ?)`,
      input.name, input.email, input.phone, hashPassword(input.password), currentTermsHash(),
    ).id;
  } catch (error) {
    if (isUniqueViolation(error))
      throw new AppError("Ese correo ya está registrado. Inicia sesión o activa tu cuenta con tu código.");
    throw error;
  }
}

const DUMMY_HASH = hashPassword("sin-cuenta");

export function authenticate(db: Db, email: string, plain: string): number {
  const user = one<{ id: number; password_hash: string | null }>(
    db, "SELECT id, password_hash FROM users WHERE email = ?", email.trim(),
  );
  // Siempre se calcula un hash, para no revelar por tiempo si el correo existe.
  const valid = verifyPassword(plain, user?.password_hash ?? DUMMY_HASH);
  if (!user?.password_hash || !valid) throw new AppError("El correo o la contraseña no coinciden.");
  return user.id;
}

/** Quien fue registrado por teléfono elige aquí su contraseña. El código sirve una sola vez. */
export function activate(db: Db, input: z.infer<typeof activateSchema>): number {
  const user = one<{ id: number }>(
    db, "SELECT id FROM users WHERE email = ? AND activation_hash = ?", input.email, hashToken(input.code),
  );
  if (!user) throw new AppError("El correo o el código no coinciden. Revisa el código con recepción.");
  run(
    db,
    `UPDATE users SET password_hash = ?, activation_hash = NULL,
     terms_accepted_at = CURRENT_TIMESTAMP, terms_hash = ? WHERE id = ?`,
    hashPassword(input.password), currentTermsHash(), user.id,
  );
  return user.id;
}

export function createSession(db: Db, userId: number, now = Date.now()): string {
  const token = newToken();
  run(db, "DELETE FROM sessions WHERE expires_at <= ?", now);
  run(
    db, "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
    hashToken(token), userId, now + SESSION_DAYS * 86_400_000,
  );
  return token;
}

export function findSessionUser(db: Db, token: string, now = Date.now()): User | undefined {
  return one<User>(
    db,
    `SELECT u.id, u.name, u.email, u.phone, u.role FROM sessions s
     JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?`,
    hashToken(token), now,
  );
}

export function endSession(db: Db, token: string): void {
  run(db, "DELETE FROM sessions WHERE token_hash = ?", hashToken(token));
}
