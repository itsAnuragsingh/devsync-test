"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Github, Loader2, CheckCircle } from "lucide-react"
import { toast } from "sonner"

export default function GitHubSetupPage() {
  const params = useParams()
  const router = useRouter()
  
  const [repositories, setRepositories] = useState([])
  const [selectedRepo, setSelectedRepo] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchRepositories()
  }, [])

  const fetchRepositories = async () => {
    try {
      const response = await fetch(`/api/workspaces/${params.id}/github/repos`)
      const data = await response.json()

      if (response.ok) {
        setRepositories(data.repositories)
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to fetch repositories",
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

  const handleSave = async () => {
    if (!selectedRepo) {
      toast({
        title: "Error",
        description: "Please select a repository",
        variant: "destructive",
      })
      return
    }

    setSaving(true)

    try {
      const response = await fetch(`/api/workspaces/${params.id}/github/setup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          repoUrl: selectedRepo,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Success",
          description: "GitHub integration configured successfully!",
        })
        router.push(`/workspace/${params.id}`)
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to configure GitHub integration",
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
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-4">
            <Button variant="ghost" size="sm" onClick={() => router.push(`/workspace/${params.id}`)} className="mr-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Workspace
            </Button>
            <h1 className="text-2xl font-bold text-gray-900">GitHub Setup</h1>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Github className="h-5 w-5 mr-2" />
              Configure GitHub Integration
            </CardTitle>
            <CardDescription>
              Select a repository to sync issues and automatically create GitHub issues for new tasks.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : (
              <>
                <div className="flex items-center space-x-2 text-green-600">
                  <CheckCircle className="h-5 w-5" />
                  <span>Successfully connected to GitHub</span>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Select Repository</label>
                  <Select value={selectedRepo} onValueChange={setSelectedRepo}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a repository" />
                    </SelectTrigger>
                    <SelectContent>
                      {repositories.map((repo) => (
                        <SelectItem key={repo.id} value={repo.html_url}>
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">{repo.name}</span>
                            <span className="text-sm text-gray-500">({repo.full_name})</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-gray-600">
                    This repository will be used to create and sync GitHub issues with your workspace tasks.
                  </p>
                </div>

                <div className="flex justify-end space-x-4">
                  <Button variant="outline" onClick={() => router.push(`/workspace/${params.id}`)}>
                    Skip for Now
                  </Button>
                  <Button onClick={handleSave} disabled={saving || !selectedRepo}>
                    {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Save Configuration
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
