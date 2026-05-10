import { prisma } from "@/lib/prisma"
import { requireAuth, unauthorizedResponse, badRequestResponse } from "@/lib/auth-helpers"
import { z } from "zod"

const createSchema = z.object({ name: z.string().min(1), layout: z.record(z.string(), z.unknown()).default({}) })

export async function GET() {
  try {
    const user = await requireAuth()
    const apps = await prisma.app.findMany({
      where: { tenantId: user.tenantId },
      include: { pages: { orderBy: { createdAt: "asc" } } },
      orderBy: { createdAt: "desc" },
    })
    return Response.json(apps)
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

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const app = await prisma.app.create({
      data: { name: parsed.data.name, layout: parsed.data.layout as any, tenantId: user.tenantId },
    })
    return Response.json(app, { status: 201 })
  } catch {
    return unauthorizedResponse()
  }
}
