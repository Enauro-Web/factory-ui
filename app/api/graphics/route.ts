import { prisma } from "@/lib/prisma"
import { requireAuth, unauthorizedResponse, badRequestResponse } from "@/lib/auth-helpers"
import { z } from "zod"

const createSchema = z.object({
  name: z.string().min(1),
  data: z.record(z.string(), z.unknown()),
})

export async function GET() {
  try {
    const user = await requireAuth()
    const graphics = await prisma.graphic.findMany({
      where: { tenantId: user.tenantId },
      orderBy: { createdAt: "desc" },
    })
    return Response.json(graphics)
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
    const graphic = await prisma.graphic.create({
      data: { name: parsed.data.name, data: parsed.data.data as any, tenantId: user.tenantId },
    })
    return Response.json(graphic, { status: 201 })
  } catch {
    return unauthorizedResponse()
  }
}
