import { auth } from "@/auth"

export async function requireAuth() {
  const session = await auth()
  if (!session?.user) {
    throw new Error("Unauthorized")
  }
  return session.user
}

export function unauthorizedResponse() {
  return Response.json({ error: "Unauthorized" }, { status: 401 })
}

export function notFoundResponse() {
  return Response.json({ error: "Not found" }, { status: 404 })
}

export function badRequestResponse(message: string) {
  return Response.json({ error: message }, { status: 400 })
}
