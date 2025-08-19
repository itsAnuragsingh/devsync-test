import { NextResponse } from "next/server"
import { getCurrentUser, getUserRole } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { sendInvitationEmail } from "@/lib/email"




export async function POST(request, { params }) {
  try {
    const { id } = await params
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userRole = await getUserRole(user.id, id)

    if (userRole !== "LEADER") {
      return NextResponse.json({ error: "Only leaders can invite members" }, { status: 403 })
    }

    const { email, role } = await request.json()

    if (!email || !role) {
      console.error("[invite] 400: Missing email or role", { email, role })
      return NextResponse.json({ error: "Email and role are required" }, { status: 400 })
    }

    // Check if user is already a member
    const existingMember = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId: id,
        user: {
          email: email,
        },
      },
    })

    if (existingMember) {
      console.error("[invite] 400: User is already a member", { email, workspaceId: id })
      return NextResponse.json({ error: "User is already a member" }, { status: 400 })
    }

    // Check if invitation already exists
    const existingInvitation = await prisma.invitation.findFirst({
      where: {
        workspaceId: id,
        email: email,
        status: "PENDING",
      },
    })

    if (existingInvitation) {
      console.error("[invite] 400: Invitation already sent", { email, workspaceId: id })
      return NextResponse.json({ error: "Invitation already sent" }, { status: 400 })
    }

    // Get workspace details
    const workspace = await prisma.workspace.findUnique({
      where: { id: id },
      include: { owner: true },
    })

    // Create invitation
    const invitation = await prisma.invitation.create({
      data: {
        email,
        role,
        workspaceId: id,
        senderId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    })

    // Send email invitation using React Email template
    try {
      const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invite/${invitation.token}`

      console.log("[invite] Sending invitation email to:", email)
      console.log("[invite] Invite URL:", inviteUrl)

      const emailResult = await sendInvitationEmail({
        to: email,
        inviterName: `${user.firstName} ${user.lastName}`,
        workspaceName: workspace.name,
        role: role.toLowerCase(),
        inviteUrl,
        expiresIn: "7 days",
      })

      console.log("[invite] Email send result:", emailResult)

      if (!emailResult.success) {
        console.error("[v0] Failed to send invitation email:", emailResult.error)
      }
    } catch (emailError) {
      console.error("[v0] Error sending invitation email:", emailError)
      // Don't fail the request if email fails
    }

    return NextResponse.json({ invitation })
  } catch (error) {
    console.error("Error creating invitation:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
