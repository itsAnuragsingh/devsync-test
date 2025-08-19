import { NextResponse } from "next/server"
import { getCurrentUser, getUserRole } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getDatabasePages, createNotionPage } from "@/lib/notion"

export async function GET(request, { params }) {
  try {
    const {id} = await params
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userRole = await getUserRole(user.id, id)

    if (!userRole) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const workspace = await prisma.workspace.findUnique({
      where: { id: id },
    })

    if (!workspace || !workspace.notionToken || !workspace.notionDatabaseId) {
      return NextResponse.json({ error: "Notion not configured" }, { status: 400 })
    }

    const response = await getDatabasePages(workspace.notionToken, workspace.notionDatabaseId)

    return NextResponse.json({ pages: response.results })
  } catch (error) {
    console.error("Error fetching Notion pages:", error)
    return NextResponse.json({ error: "Failed to fetch Notion pages" }, { status: 500 })
  }
}

export async function POST(request, { params }) {
  try {
    const { id } = await params
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userRole = await getUserRole(user.id, id)

    if (userRole !== "LEADER") {
      return NextResponse.json({ error: "Only leaders can create Notion pages" }, { status: 403 })
    }

    const { title, description, priority, status } = await request.json()

    if (!title) {
      return NextResponse.json({ error: "Page title is required" }, { status: 400 })
    }

    const workspace = await prisma.workspace.findUnique({
      where: { id: id },
    })

    if (!workspace || !workspace.notionToken || !workspace.notionDatabaseId) {
      return NextResponse.json({ error: "Notion not configured" }, { status: 400 })
    }

    const taskData = {
      title,
      description,
      priority: priority || "medium",
      status: status || "todo",
    }

    const page = await createNotionPage(workspace.notionToken, workspace.notionDatabaseId, taskData)

    return NextResponse.json({ page })
  } catch (error) {
    console.error("Error creating Notion page:", error)
    return NextResponse.json({ error: "Failed to create Notion page" }, { status: 500 })
  }
}
