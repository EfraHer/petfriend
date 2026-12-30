export type Status = "pending" | "confirmed" | "completed" | "cancelled";

export const STATUS_LABEL: Record<Status, string> = {
  pending: "Por confirmar",
  confirmed: "Confirmada",
  completed: "Atendida",
  cancelled: "Cancelada",
};

const NEXT: Record<Status, readonly Status[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export const canMove = (from: Status, to: Status) => NEXT[from].includes(to);

export type Appointment = {
  id: number;
  pet_id: number;
  pet_name: string;
  owner_id: number;
  owner_name: string;
  owner_phone: string;
  service_name: string;
  starts_at: string;
  status: Status;
  estimated_cents: number;
};
