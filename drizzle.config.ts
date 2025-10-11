import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./src/core/adapters/drizzlePglite/migrations",
  schema: "./src/core/adapters/drizzlePglite/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: "",
  },
});
