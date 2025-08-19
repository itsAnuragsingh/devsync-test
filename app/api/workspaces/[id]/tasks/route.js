import { NextResponse } from "next/server"
import { getCurrentUser, getUserRole } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { GitHubAPI } from "@/lib/github"
import { createNotionPage } from "@/lib/notion"

export async function GET(request, { params }) {
  // Await params for Next.js 15+
  const { id } = await params
  
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userRole = await getUserRole(user.id, id)

    if (!userRole) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const tasks = await prisma.task.findMany({
      where: { workspaceId: id },
      include: {
        creator: true,
        assignee: true,
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({ tasks })
  } catch (error) {
    console.error("Error fetching tasks:", error)
    return NextResponse.json({ error: "Failed to fetch tasks" }, { status: 500 })
  }
}

export async function POST(request, { params }) {
  // Await params for Next.js 15+
  const { id } = await params
  
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userRole = await getUserRole(user.id, id)

    if (userRole !== "LEADER") {
      return NextResponse.json({ error: "Only leaders can create tasks" }, { status: 403 })
    }

    const {
      title,
      description,
      priority,
      dueDate,
      assigneeId,
      createGitHubIssue,
      createNotionPage: shouldCreateNotionPage,
    } = await request.json()

    if (!title) {
      return NextResponse.json({ error: "Task title is required" }, { status: 400 })
    }

    const workspace = await prisma.workspace.findUnique({
      where: { id },
    })

    if (!workspace) {
      return NextResponse.json({ error: "Workspace not found" }, { status: 404 })
    }

    let githubIssueData = null
    let notionPageData = null

    // Create GitHub issue if requested and GitHub is configured
    if (createGitHubIssue && workspace.githubToken && workspace.githubRepoUrl) {
      try {
        const repoInfo = GitHubAPI.parseRepoUrl(workspace.githubRepoUrl)
        if (repoInfo) {
          const github = new GitHubAPI(workspace.githubToken)
          const issue = await github.createIssue(repoInfo.owner, repoInfo.repo, {
            title,
            body: description || "Created from Project Manager workspace",
            labels: [priority.toLowerCase()],
          })

          githubIssueData = {
            // Convert to string to avoid INT4 overflow
            githubIssueId: issue.id.toString(),
            githubIssueNumber: issue.number,
            githubIssueUrl: issue.html_url,
          }
        }
      } catch (githubError) {
        console.error("Error creating GitHub issue:", githubError)
        // Continue creating task even if GitHub issue creation fails
      }
    }

    if (shouldCreateNotionPage && workspace.notionToken && workspace.notionDatabaseId) {
      try {
        const taskData = {
          title,
          description,
          priority: priority || "medium",
          status: "todo",
          dueDate,
        }

        const page = await createNotionPage(workspace.notionToken, workspace.notionDatabaseId, taskData)

        notionPageData = {
          notionPageId: page.id,
          notionUrl: page.url,
        }
      } catch (notionError) {
        console.error("Error creating Notion page:", notionError)
        // Continue creating task even if Notion page creation fails
      }
    }

    // Create task in database
    const task = await prisma.task.create({
      data: {
        title,
        description,
        priority,
        dueDate: dueDate ? new Date(dueDate) : null,
        workspaceId: id,
        creatorId: user.id,
        assigneeId: assigneeId || null,
        ...githubIssueData,
        ...notionPageData,
      },
      include: {
        creator: true,
        assignee: true,
      },
    })

    return NextResponse.json({ task })
  } catch (error) {
    console.error("Error creating task:", error)
    return NextResponse.json({ error: "Failed to create task" }, { status: 500 })
  }
}