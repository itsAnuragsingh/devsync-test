import { NextResponse } from "next/server"
import { getCurrentUser, getUserRole } from "@/lib/auth"
import { validateNotionToken, getDatabases } from "@/lib/notion"

export async function POST(request, { params }) {
  try {
    const { id } = await params
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userRole = await getUserRole(user.id, id)

    if (userRole !== "LEADER") {
      return NextResponse.json({ error: "Only leaders can configure Notion integration" }, { status: 403 })
    }

    const { token } = await request.json()

    if (!token) {
      return NextResponse.json({ error: "Token is required" }, { status: 400 })
    }

    try {
      const isValid = await validateNotionToken(token)

      if (!isValid) {
        return NextResponse.json(
          {
            error: "Invalid token or insufficient permissions",
            valid: false,
          },
          { status: 400 },
        )
      }

      const response = await getDatabases(token)

      return NextResponse.json({
        databases: response.results,
        valid: true,
      })
    } catch (error) {
      return NextResponse.json(
        {
          error: "Invalid token or insufficient permissions",
          valid: false,
        },
        { status: 400 },
      )
    }
  } catch (error) {
    console.error("Error validating Notion token:", error)
    return NextResponse.json({ error: "Failed to validate token" }, { status: 500 })
  }
}
