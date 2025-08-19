import { NextResponse } from "next/server"
import { getCurrentUser, getUserRole } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(request, { params }) {
  const {id} = await params
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userRole = await getUserRole(user.id, id)

    if (userRole !== "LEADER") {
      return NextResponse.json({ error: "Only leaders can access analytics" }, { status: 403 })
    }

    // Get task analytics
    const tasks = await prisma.task.findMany({
      where: { workspaceId: id },
      include: {
        assignee: true,
        creator: true,
      },
    })

    // Get member analytics
    const members = await prisma.workspaceMember.findMany({
      where: { workspaceId: id },
      include: {
        user: true,
      },
    })

    // Calculate analytics
    const tasksByStatus = tasks.reduce((acc, task) => {
      acc[task.status] = (acc[task.status] || 0) + 1
      return acc
    }, {})

    const tasksByPriority = tasks.reduce((acc, task) => {
      acc[task.priority] = (acc[task.priority] || 0) + 1
      return acc
    }, {})

    const memberPerformance = members.map((member) => {
      const memberTasks = tasks.filter((task) => task.assigneeId === member.userId)
      const completedTasks = memberTasks.filter((task) => task.status === "DONE")

      return {
        userId: member.userId,
        name: `${member.user.firstName} ${member.user.lastName}`,
        totalTasks: memberTasks.length,
        completedTasks: completedTasks.length,
        completionRate: memberTasks.length > 0 ? (completedTasks.length / memberTasks.length) * 100 : 0,
      }
    })

    const overdueTasks = tasks.filter(
      (task) => task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "DONE",
    )

    const analytics = {
      totalTasks: tasks.length,
      tasksByStatus,
      tasksByPriority,
      memberPerformance,
      overdueTasks: overdueTasks.length,
      completionRate: tasks.length > 0 ? ((tasksByStatus.DONE || 0) / tasks.length) * 100 : 0,
    }

    return NextResponse.json({ analytics })
  } catch (error) {
    console.error("Error fetching analytics:", error)
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 })
  }
}
