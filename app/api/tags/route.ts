import { prisma } from "@/lib/prisma"
import { requireAuth, unauthorizedResponse, badRequestResponse } from "@/lib/auth-helpers"
import { z } from "zod"

const createSchema = z.object({
  name: z.string().min(1).regex(/^[a-zA-Z_][a-zA-Z0-9_]*$/, "Name must be a valid identifier"),
  topic: z.string().min(1),
  path: z.string().default(""),
  type: z.enum(["number", "boolean", "string"]).default("number"),
})

export async function GET() {
  try {
    const user = await requireAuth()
    const tags = await prisma.tag.findMany({
      where: { tenantId: user.tenantId },
      orderBy: { name: "asc" },
    })
    return Response.json(tags)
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

    const tag = await prisma.tag.create({
      data: { ...parsed.data, tenantId: user.tenantId },
    })
    return Response.json(tag, { status: 201 })
  } catch (e: unknown) {
    if ((e as { code?: string }).code === "P2002") {
      return badRequestResponse("Tag name already exists")
    }
    return unauthorizedResponse()
  }
}
