"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { useUser } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, XCircle, Loader2 } from "lucide-react"
import { toast } from "sonner"

export default function InvitationPage() {
  const params = useParams()
  const router = useRouter()
  const { isSignedIn, user, isLoaded } = useUser()
  
  const [invitation, setInvitation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [accepting, setAccepting] = useState(false)

  useEffect(() => {
    if (isLoaded) {
      fetchInvitation()
    }
  }, [isLoaded, params.token])

  const fetchInvitation = async () => {
    try {
      const response = await fetch(`/api/invitations/${params.token}`)
      const data = await response.json()

      if (response.ok) {
        setInvitation(data.invitation)
      } else {
        toast({
          title: "Error",
          description: data.error || "Invalid or expired invitation",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const acceptInvitation = async () => {
    if (!isSignedIn) {
      router.push(`/sign-in?redirect_url=${window.location.pathname}`)
      return
    }

    setAccepting(true)

    try {
      const response = await fetch(`/api/invitations/${params.token}/accept`, {
        method: "POST",
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Success",
          description: "Invitation accepted! Welcome to the team.",
        })
        router.push(`/workspace/${data.workspaceId}`)
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to accept invitation",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      })
    } finally {
      setAccepting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!invitation) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <CardTitle>Invalid Invitation</CardTitle>
            <CardDescription>This invitation link is invalid or has expired.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push("/")} className="w-full">
              Go to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
          <CardTitle>You're Invited!</CardTitle>
          <CardDescription>
            Join <strong>{invitation.workspace.name}</strong> as a {invitation.role.toLowerCase()}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <p className="text-sm text-gray-600">
              Invited by {invitation.sender.firstName} {invitation.sender.lastName}
            </p>
            {invitation.workspace.description && (
              <p className="text-sm text-gray-500 mt-2">{invitation.workspace.description}</p>
            )}
          </div>

          {!isSignedIn ? (
            <div className="space-y-2">
              <Button
                onClick={() => router.push(`/sign-in?redirect_url=${window.location.pathname}`)}
                className="w-full"
              >
                Sign In to Accept
              </Button>
              <Button
                onClick={() => router.push(`/sign-up?redirect_url=${window.location.pathname}`)}
                variant="outline"
                className="w-full"
              >
                Sign Up to Accept
              </Button>
            </div>
          ) : (
            <Button onClick={acceptInvitation} disabled={accepting} className="w-full">
              {accepting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Accept Invitation
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
