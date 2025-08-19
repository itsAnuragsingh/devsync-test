import { NextResponse } from "next/server"
import { getCurrentUser, getUserRole } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getDatabases } from "@/lib/notion"

export async function GET(request, { params }) {
  try {
    const { id } = await params
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userRole = await getUserRole(user.id, id)

    if (userRole !== "LEADER") {
      return NextResponse.json({ error: "Only leaders can access Notion integration" }, { status: 403 })
    }

    const workspace = await prisma.workspace.findUnique({
      where: { id: id },
    })

    if (!workspace || !workspace.notionToken) {
      return NextResponse.json({ error: "Notion not connected" }, { status: 400 })
    }

    const response = await getDatabases(workspace.notionToken)

    return NextResponse.json({ databases: response.results })
  } catch (error) {
    console.error("Error fetching Notion databases:", error)
    return NextResponse.json({ error: "Failed to fetch databases" }, { status: 500 })
  }
}
