import { prisma } from "@/lib/prisma"
import { requireAuth, unauthorizedResponse, badRequestResponse } from "@/lib/auth-helpers"
import { z } from "zod"

const createSchema = z.object({
  name: z.string().min(1),
  appId: z.string().min(1),
  config: z.object({ instances: z.array(z.unknown()) }).default({ instances: [] }),
})

export async function GET(request: Request) {
  try {
    const user = await requireAuth()
    const { searchParams } = new URL(request.url)
    const appId = searchParams.get("appId")

    const pages = await prisma.page.findMany({
      where: { tenantId: user.tenantId, ...(appId ? { appId } : {}) },
      orderBy: { createdAt: "asc" },
    })
    return Response.json(pages)
  } catch {
    return unauthorizedResponse()
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth()
    const body = await request.json()
    const parsed = createSchema.safeParse(body)
    if (!parsed.success) return badRequestResponse(parsed.error.message)

    // Verify app belongs to tenant
    const app = await prisma.app.findFirst({ where: { id: parsed.data.appId, tenantId: user.tenantId } })
    if (!app) return badRequestResponse("App not found")

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const page = await prisma.page.create({
      data: { name: parsed.data.name, appId: parsed.data.appId, config: parsed.data.config as any, tenantId: user.tenantId },
    })
    return Response.json(page, { status: 201 })
  } catch {
    return unauthorizedResponse()
  }
}
