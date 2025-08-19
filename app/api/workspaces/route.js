import { NextResponse } from "next/server"
import { getCurrentUser, getUserWorkspaces } from "@/lib/auth"
import { prisma } from "@/lib/prisma" // Declare the prisma variable

export async function GET() {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const workspaces = await getUserWorkspaces(user.id)

    return NextResponse.json({ workspaces })
  } catch (error) {
    console.error("Error fetching workspaces:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { name, description } = await request.json()

    if (!name) {
      return NextResponse.json({ error: "Workspace name is required" }, { status: 400 })
    }

    // Create slug from name
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")

    const workspace = await prisma.workspace.create({
      data: {
        name,
        description,
        slug,
        ownerId: user.id,
      },
      include: {
        owner: true,
        _count: {
          select: {
            members: true,
            tasks: true,
          },
        },
      },
    })

    return NextResponse.json({ workspace })
  } catch (error) {
    console.error("Error creating workspace:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
