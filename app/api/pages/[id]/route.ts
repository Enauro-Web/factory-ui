import { prisma } from "@/lib/prisma"
import { requireAuth, unauthorizedResponse, notFoundResponse, badRequestResponse } from "@/lib/auth-helpers"
import { z } from "zod"

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  config: z.object({ instances: z.array(z.unknown()) }).optional(),
})

export async function GET(_req: Request, ctx: RouteContext<"/api/pages/[id]">) {
  try {
    const user = await requireAuth()
    const { id } = await ctx.params
    const page = await prisma.page.findFirst({ where: { id, tenantId: user.tenantId } })
    if (!page) return notFoundResponse()
    return Response.json(page)
  } catch {
    return unauthorizedResponse()
  }
}

export async function PUT(request: Request, ctx: RouteContext<"/api/pages/[id]">) {
  try {
    const user = await requireAuth()
    const { id } = await ctx.params
    const body = await request.json()
    const parsed = updateSchema.safeParse(body)
    if (!parsed.success) return badRequestResponse(parsed.error.message)

    const existing = await prisma.page.findFirst({ where: { id, tenantId: user.tenantId } })
    if (!existing) return notFoundResponse()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const page = await prisma.page.update({ where: { id }, data: parsed.data as any })
    return Response.json(page)
  } catch {
    return unauthorizedResponse()
  }
}

export async function DELETE(_req: Request, ctx: RouteContext<"/api/pages/[id]">) {
  try {
    const user = await requireAuth()
    const { id } = await ctx.params
    const existing = await prisma.page.findFirst({ where: { id, tenantId: user.tenantId } })
    if (!existing) return notFoundResponse()

    await prisma.page.delete({ where: { id } })
    return new Response(null, { status: 204 })
  } catch {
    return unauthorizedResponse()
  }
}
