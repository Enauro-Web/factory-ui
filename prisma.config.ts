import { defineConfig } from "@prisma/config"

export default defineConfig({
  datasource: {
    url: process.env.DATABASE_URL ?? "postgresql://factory:factory_secret@localhost:5432/factory_ui",
  },
})
