import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// Setup Caching untuk Development (Mencegah "Too many connections")
const globalForDb = globalThis as unknown as {
  conn: postgres.Sql | undefined;
};

// Gunakan DATABASE_URL dari env (Pastikan ini yang Transaction Mode / Port 6543)
const connectionString = process.env.DATABASE_URL!;

// Logic Singleton
const client =
  globalForDb.conn ??
  postgres(connectionString, {
    prepare: false, // WAJIB FALSE untuk Supabase Transaction Pooler
  });

if (process.env.NODE_ENV !== "production") globalForDb.conn = client;

// Inisialisasi Drizzle
export const db = drizzle(client, { schema });
