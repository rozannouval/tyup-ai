import { defineConfig } from "drizzle-kit";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env" });

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    // PENTING: Gunakan DIRECT_URL (Port 5432) khusus untuk migrasi
    url: process.env.DIRECT_URL!,
  },
});
