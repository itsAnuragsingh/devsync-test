import { NextResponse } from "next/server"
import { getCurrentUser, getUserRole } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { GitHubAPI } from "@/lib/github"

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

    const workspace = await prisma.workspace.findUnique({
      where: { id: id },
    })

    if (!workspace || !workspace.githubToken || !workspace.githubRepoUrl) {
      return NextResponse.json({ error: "GitHub not configured" }, { status: 400 })
    }

    const repoInfo = GitHubAPI.parseRepoUrl(workspace.githubRepoUrl)
    if (!repoInfo) {
      return NextResponse.json({ error: "Invalid repository configuration" }, { status: 400 })
    }

    const github = new GitHubAPI(workspace.githubToken)
    const issues = await github.getRepoIssues(repoInfo.owner, repoInfo.repo)

    return NextResponse.json({ issues })
  } catch (error) {
    console.error("Error fetching GitHub issues:", error)
    return NextResponse.json({ error: "Failed to fetch GitHub issues" }, { status: 500 })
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
      return NextResponse.json({ error: "Only leaders can create GitHub issues" }, { status: 403 })
    }

    const { title, body, labels, assignees } = await request.json()

    if (!title) {
      return NextResponse.json({ error: "Issue title is required" }, { status: 400 })
    }

    const workspace = await prisma.workspace.findUnique({
      where: { id: id },
    })

    if (!workspace || !workspace.githubToken || !workspace.githubRepoUrl) {
      return NextResponse.json({ error: "GitHub not configured" }, { status: 400 })
    }

    const repoInfo = GitHubAPI.parseRepoUrl(workspace.githubRepoUrl)
    if (!repoInfo) {
      return NextResponse.json({ error: "Invalid repository configuration" }, { status: 400 })
    }

    const github = new GitHubAPI(workspace.githubToken)
    const issue = await github.createIssue(repoInfo.owner, repoInfo.repo, {
      title,
      body,
      labels,
      assignees,
    })

    return NextResponse.json({ issue })
  } catch (error) {
    console.error("Error creating GitHub issue:", error)
    return NextResponse.json({ error: "Failed to create GitHub issue" }, { status: 500 })
  }
}
