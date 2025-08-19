import { NextResponse } from "next/server"
import { getCurrentUser, getUserRole } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get("code")
    const state = searchParams.get("state") // workspaceId
    const error = searchParams.get("error")

    if (error) {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/workspace/${state}?error=github_auth_failed`)
    }

    if (!code || !state) {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/workspace/${state}?error=invalid_callback`)
    }

    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/sign-in`)
    }

    const userRole = await getUserRole(user.id, state)
    if (userRole !== "LEADER") {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/workspace/${state}?error=unauthorized`)
    }

    // Exchange code for access token
    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      }),
    })

    const tokenData = await tokenResponse.json()

    if (tokenData.error) {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/workspace/${state}?error=token_exchange_failed`)
    }

    // Get user's GitHub info to verify token
    const githubResponse = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        Accept: "application/vnd.github.v3+json",
      },
    })

    if (!githubResponse.ok) {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/workspace/${state}?error=github_api_failed`)
    }

    const githubUser = await githubResponse.json()

    // Update workspace with GitHub token
    await prisma.workspace.update({
      where: { id: state },
      data: {
        githubToken: tokenData.access_token,
      },
    })

    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/workspace/${state}/github/setup`)
  } catch (error) {
    console.error("GitHub callback error:", error)
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/workspace/${state}?error=callback_failed`)
  }
}
