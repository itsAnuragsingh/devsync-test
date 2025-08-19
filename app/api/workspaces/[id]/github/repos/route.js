import { NextResponse } from "next/server"
import { getCurrentUser, getUserRole } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { GitHubAPI } from "@/lib/github"

export async function GET(request,{params}) {
  // Await params from request
 
  const { id } = await params

  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userRole = await getUserRole(user.id, id)

    if (userRole !== "LEADER") {
      return NextResponse.json({ error: "Only leaders can access GitHub integration" }, { status: 403 })
    }

    const workspace = await prisma.workspace.findUnique({
      where: { id },
    })

    if (!workspace || !workspace.githubToken) {
      return NextResponse.json({ error: "GitHub not connected" }, { status: 400 })
    }

    const github = new GitHubAPI(workspace.githubToken)
    const repositories = await github.getUserRepos()

    return NextResponse.json({ repositories })
  } catch (error) {
    console.error("Error fetching GitHub repositories:", error)
    return NextResponse.json({ error: "Failed to fetch repositories" }, { status: 500 })
  }
}
