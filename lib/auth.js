import { currentUser } from "@clerk/nextjs/server"
import { prisma } from "./prisma"

export async function getCurrentUser() {
  const clerkUser = await currentUser()

  if (!clerkUser) {
    return null
  }

  // Find or create user in database
  let user = await prisma.user.findUnique({
    where: { clerkId: clerkUser.id },
  })

  if (!user) {
    user = await prisma.user.create({
      data: {
        clerkId: clerkUser.id,
        email: clerkUser.emailAddresses[0]?.emailAddress || "",
        firstName: clerkUser.firstName,
        lastName: clerkUser.lastName,
        imageUrl: clerkUser.imageUrl,
      },
    })
  }

  return user
}

export async function getUserWorkspaces(userId) {
  return await prisma.workspace.findMany({
    where: {
      OR: [
        { ownerId: userId },
        {
          members: {
            some: { userId: userId },
          },
        },
      ],
    },
    include: {
      owner: true,
      members: {
        include: {
          user: true,
        },
      },
      _count: {
        select: {
          members: true,
          tasks: true,
        },
      },
    },
    orderBy: {
      updatedAt: "desc",
    },
  })
}

export async function getUserRole(userId, workspaceId) {
  const workspace = await prisma.workspace.findUnique({
    where: { id: workspaceId },
    include: {
      members: {
        where: { userId: userId },
      },
    },
  })

  if (!workspace) return null

  // Check if user is owner
  if (workspace.ownerId === userId) {
    return "LEADER"
  }

  // Check if user is member
  const member = workspace.members[0]
  return member ? member.role : null
}
