import { all, type Db, run } from "../../shared/db/connection.ts";
import { type Actor, assertCan } from "../auth/permissions.ts";

export type AuditEntry = { id: number; actor: string; detail: string; created_at: string };

export function record(db: Db, actor: Actor, detail: string): void {
  run(db, "INSERT INTO audit_log (actor_id, detail) VALUES (?, ?)", actor.id, detail);
}

export function listAudit(db: Db, actor: Actor): AuditEntry[] {
  assertCan(actor, "audit:view");
  return all(
    db,
    `SELECT a.id, u.name AS actor, a.detail, a.created_at FROM audit_log a
     JOIN users u ON u.id = a.actor_id ORDER BY a.id DESC LIMIT 100`,
  );
}
