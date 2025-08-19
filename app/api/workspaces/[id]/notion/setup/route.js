import { NextResponse } from "next/server"
import { getCurrentUser, getUserRole } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getDatabase } from "@/lib/notion"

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

    const { token, databaseId } = await request.json()

    if (!token || !databaseId) {
      return NextResponse.json({ error: "Token and database ID are required" }, { status: 400 })
    }

    try {
      await getDatabase(token, databaseId)
    } catch (error) {
      return NextResponse.json({ error: "Cannot access database. Check permissions." }, { status: 400 })
    }

    // Update workspace with token and database ID
    await prisma.workspace.update({
      where: { id: id },
      data: {
        notionToken: token,
        notionDatabaseId: databaseId,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error setting up Notion integration:", error)
    return NextResponse.json({ error: "Failed to setup Notion integration" }, { status: 500 })
  }
}
