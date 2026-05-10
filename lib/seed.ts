/**
 * Run with: npx tsx lib/seed.ts
 * Creates a demo tenant and user for development.
 */
import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { hash } from "bcryptjs"

const adapter = new PrismaPg(process.env.DATABASE_URL ?? "postgresql://factory:factory_secret@localhost:5432/factory_ui")
const prisma = new PrismaClient({ adapter })

async function main() {
  const tenant = await prisma.tenant.upsert({
    where: { id: "demo-tenant" },
    update: {},
    create: { id: "demo-tenant", name: "Demo Factory" },
  })

  const passwordHash = await hash("password123", 12)

  await prisma.user.upsert({
    where: { email: "admin@demo.com" },
    update: {},
    create: {
      email: "admin@demo.com",
      passwordHash,
      name: "Admin",
      tenantId: tenant.id,
    },
  })

  console.log("Seed complete. Login: admin@demo.com / password123")
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
