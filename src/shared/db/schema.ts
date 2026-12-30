export const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  phone TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('client','reception','admin','owner')),
  password_hash TEXT,
  activation_hash TEXT,
  terms_accepted_at TEXT,
  terms_hash TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  base_price_cents INTEGER NOT NULL CHECK (base_price_cents > 0),
  price_by_size INTEGER NOT NULL DEFAULT 0 CHECK (price_by_size IN (0,1))
);

CREATE TABLE IF NOT EXISTS pets (
  id INTEGER PRIMARY KEY,
  owner_id INTEGER NOT NULL REFERENCES users(id),
  name TEXT NOT NULL,
  species TEXT NOT NULL,
  breed TEXT NOT NULL,
  coat TEXT NOT NULL,
  size TEXT NOT NULL CHECK (size IN ('small','medium','large')),
  weight_kg REAL NOT NULL CHECK (weight_kg > 0),
  birth_date TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS pets_by_owner ON pets(owner_id);

CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY,
  pet_id INTEGER NOT NULL REFERENCES pets(id),
  service_id INTEGER NOT NULL REFERENCES services(id),
  starts_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','confirmed','completed','cancelled')),
  estimated_cents INTEGER NOT NULL,
  created_by INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- La base de datos garantiza que un horario no se reserve dos veces.
CREATE UNIQUE INDEX IF NOT EXISTS one_appointment_per_slot
  ON appointments(starts_at) WHERE status <> 'cancelled';
CREATE INDEX IF NOT EXISTS appointments_by_pet ON appointments(pet_id);

CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY,
  actor_id INTEGER NOT NULL REFERENCES users(id),
  detail TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`;

/** Catálogo inicial: [slug, nombre, descripción, precio base en centavos, varía por tamaño] */
export const INITIAL_SERVICES: [string, string, string, number, 0 | 1][] = [
  ["consulta", "Consulta general", "Revisión completa, peso, temperatura y plan de cuidados por escrito.", 35000, 0],
  ["vacunas", "Vacunación", "Aplicamos la vacuna que toca y la anotamos en su ficha.", 42000, 0],
  ["desparasitacion", "Desparasitación", "Interna y externa, con la dosis calculada según su peso.", 25000, 1],
  ["estetica", "Baño y estética", "Baño, secado, corte de uñas y limpieza de oídos.", 30000, 1],
  ["dental", "Limpieza dental", "Limpieza con ultrasonido y revisión de encías.", 90000, 1],
  ["esterilizacion", "Esterilización", "Valoración previa, cirugía y revisión después de la operación.", 120000, 1],
];
