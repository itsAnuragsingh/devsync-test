import { NextResponse } from "next/server"
import { getCurrentUser, getUserRole } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { updateNotionPageStatus } from "@/lib/notion"


export async function PATCH(request, { params }) {
  // Await params for Next.js 15+
  const { id, taskId } = await params
  
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userRole = await getUserRole(user.id, id)

    if (!userRole) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const { status } = await request.json()

    if (!status) {
      return NextResponse.json({ error: "Status is required" }, { status: 400 })
    }
    // Fetch workspace to check for Notion integration
    const workspace = await prisma.workspace.findUnique({
      where: { id: id },
      select: {
        notionToken: true,
        notionDatabaseId: true,
      },
    })

    // Check if task exists and user has permission to update it
    const task = await prisma.task.findFirst({
      where: {
        id: taskId,
        workspaceId: id,
      },
    })

    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 })
    }

    // Allow task assignee or leaders to update status
    if (task.assigneeId !== user.id && userRole !== "LEADER") {
      return NextResponse.json({ error: "You can only update tasks assigned to you" }, { status: 403 })
    }

    // Update task status
    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: { status },
      include: {
        creator: true,
        assignee: true,
      },
    })
    if (workspace?.notionToken && task.notionPageId) {
      try {
        await updateNotionPageStatus(workspace.notionToken, task.notionPageId, status)
        console.log(`[v0] Successfully synced task ${task.id} status to Notion`)
      } catch (notionError) {
        console.error(`[v0] Failed to sync status to Notion:`, notionError)
        // Don't fail the entire request if Notion sync fails
      }
    }

    

    return NextResponse.json({ task: updatedTask })
  } catch (error) {
    console.error("Error updating task status:", error)
    return NextResponse.json({ error: "Failed to update task status" }, { status: 500 })
  }
}