import { prisma } from "@/lib/prisma"
import { requireAuth, unauthorizedResponse, notFoundResponse, badRequestResponse } from "@/lib/auth-helpers"
import { z } from "zod"

const updateSchema = z.object({
  name: z.string().min(1).regex(/^[a-zA-Z_][a-zA-Z0-9_]*$/).optional(),
  topic: z.string().min(1).optional(),
  path: z.string().optional(),
  type: z.enum(["number", "boolean", "string"]).optional(),
})

export async function PUT(request: Request, ctx: RouteContext<"/api/tags/[id]">) {
  try {
    const user = await requireAuth()
    const { id } = await ctx.params
    const body = await request.json()
    const parsed = updateSchema.safeParse(body)
    if (!parsed.success) return badRequestResponse(parsed.error.message)

    const existing = await prisma.tag.findFirst({ where: { id, tenantId: user.tenantId } })
    if (!existing) return notFoundResponse()

    const tag = await prisma.tag.update({ where: { id }, data: parsed.data })
    return Response.json(tag)
  } catch {
    return unauthorizedResponse()
  }
}

export async function DELETE(_req: Request, ctx: RouteContext<"/api/tags/[id]">) {
  try {
    const user = await requireAuth()
    const { id } = await ctx.params
    const existing = await prisma.tag.findFirst({ where: { id, tenantId: user.tenantId } })
    if (!existing) return notFoundResponse()

    await prisma.tag.delete({ where: { id } })
    return new Response(null, { status: 204 })
  } catch {
    return unauthorizedResponse()
  }
}
