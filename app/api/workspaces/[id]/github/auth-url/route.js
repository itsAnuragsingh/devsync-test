import { NextResponse } from "next/server"
import { getCurrentUser, getUserRole } from "@/lib/auth"
import { getGitHubAuthUrl } from "@/lib/github"

export async function GET(request, { params }) {
  try {
    const { id } = await params
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userRole = await getUserRole(user.id, id)

    if (userRole !== "LEADER") {
      return NextResponse.json({ error: "Only leaders can connect GitHub" }, { status: 403 })
    }

    const authUrl = await getGitHubAuthUrl(id)
    
    return NextResponse.json({ authUrl })
  } catch (error) {
    console.error("Error generating GitHub auth URL:", error)
    return NextResponse.json({ error: "Failed to generate auth URL" }, { status: 500 })
  }
}
