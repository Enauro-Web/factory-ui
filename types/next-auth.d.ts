import "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      email: string
      name: string
      tenantId: string
      tenantName: string
    }
  }

  interface User {
    tenantId: string
    tenantName: string
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    tenantId: string
    tenantName: string
  }
}
