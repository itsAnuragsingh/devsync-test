import { NextResponse } from "next/server"
import { getCurrentUser, getUserRole } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { GitHubAPI } from "@/lib/github"

export async function POST(request, { params }) {
  const { id } = await params

  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userRole = await getUserRole(user.id, id)

    if (userRole !== "LEADER") {
      return NextResponse.json({ error: "Only leaders can configure GitHub integration" }, { status: 403 })
    }

    const { repoUrl } = await request.json()

    if (!repoUrl) {
      return NextResponse.json({ error: "Repository URL is required" }, { status: 400 })
    }

    const workspace = await prisma.workspace.findUnique({
      where: { id },
    })

    if (!workspace || !workspace.githubToken) {
      return NextResponse.json({ error: "GitHub not connected" }, { status: 400 })
    }

    // Validate repository access
    const repoInfo = GitHubAPI.parseRepoUrl(repoUrl)
    if (!repoInfo) {
      return NextResponse.json({ error: "Invalid repository URL" }, { status: 400 })
    }

    const github = new GitHubAPI(workspace.githubToken)

    try {
      await github.getRepo(repoInfo.owner, repoInfo.repo)
    } catch (error) {
      return NextResponse.json({ error: "Cannot access repository. Check permissions." }, { status: 400 })
    }

    // Update workspace with repository URL
    await prisma.workspace.update({
      where: { id },
      data: {
        githubRepoUrl: repoUrl,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error setting up GitHub integration:", error)
    return NextResponse.json({ error: "Failed to setup GitHub integration" }, { status: 500 })
  }
}
 
