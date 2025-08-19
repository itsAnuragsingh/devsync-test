import { NextResponse } from "next/server"
import { getCurrentUser, getUserRole } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(request, { params }) {
  try {
    const { id } = await params
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userRole = await getUserRole(user.id, id)

    if (!userRole) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    // Get tasks assigned to the current user
    const myTasks = await prisma.task.findMany({
      where: {
        workspaceId: id,
        assigneeId: user.id,
      },
      include: {
        creator: true,
        assignee: true,
      },
      orderBy: { createdAt: "desc" },
    })

    // Get all tasks in the workspace for team view
    const allTasks = await prisma.task.findMany({
      where: { workspaceId: id },
      include: {
        creator: true,
        assignee: true,
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({ myTasks, allTasks })
  } catch (error) {
    console.error("Error fetching my tasks:", error)
    return NextResponse.json({ error: "Failed to fetch tasks" }, { status: 500 })
  }
}
