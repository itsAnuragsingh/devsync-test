"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Settings, Users, Plus, Github, FileText, ExternalLink, BarChart3, User } from "lucide-react"
import { toast } from "sonner"
import { getGitHubAuthUrl } from "@/lib/github"
import KanbanBoard from "@/components/kanban-board"

export default function WorkspacePage() {
  const params = useParams()
  const router = useRouter()
  
  const [workspace, setWorkspace] = useState(null)
  const [userRole, setUserRole] = useState(null)
  const [tasks, setTasks] = useState([])
  const [githubIssues, setGithubIssues] = useState([])
  const [notionPages, setNotionPages] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchWorkspace()
    fetchTasks()
    fetchGitHubIssues()
    fetchNotionPages()
  }, [params.id])

  const fetchWorkspace = async () => {
    try {
      const response = await fetch(`/api/workspaces/${params.id}`)
      const data = await response.json()

      if (response.ok) {
        setWorkspace(data.workspace)
        setUserRole(data.userRole)
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to load workspace",
          variant: "destructive",
        })
        router.push("/dashboard")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      })
      router.push("/dashboard")
    } finally {
      setLoading(false)
    }
  }

  const fetchTasks = async () => {
    try {
      const response = await fetch(`/api/workspaces/${params.id}/tasks`)
      const data = await response.json()

      if (response.ok) {
        setTasks(data.tasks)
      }
    } catch (error) {
      console.error("Error fetching tasks:", error)
    }
  }

  const fetchGitHubIssues = async () => {
    try {
      const response = await fetch(`/api/workspaces/${params.id}/github/issues`)
      const data = await response.json()

      if (response.ok) {
        setGithubIssues(data.issues)
      }
    } catch (error) {
      console.error("Error fetching GitHub issues:", error)
    }
  }

  const fetchNotionPages = async () => {
    try {
      const response = await fetch(`/api/workspaces/${params.id}/notion/pages`)
      const data = await response.json()

      if (response.ok) {
        setNotionPages(data.pages)
      }
    } catch (error) {
      console.error("Error fetching Notion pages:", error)
    }
  }

  const handleTaskUpdate = (updatedTask) => {
    setTasks(tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task)))
  }

  const connectGitHub = async () => {
    try {
      const response = await fetch(`/api/workspaces/${params.id}/github/auth-url`)
      const data = await response.json()
      
      if (response.ok) {
        window.location.href = data.authUrl
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to initiate GitHub connection",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to initiate GitHub connection",
        variant: "destructive",
      })
    }
  }

  const connectNotion = () => {
    router.push(`/workspace/${params.id}/notion/setup`)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!workspace) {
    return null
  }

  const isLeader = userRole === "LEADER"
  const isGitHubConnected = workspace.githubToken && workspace.githubRepoUrl
  const isNotionConnected = workspace.notionToken && workspace.notionDatabaseId

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center">
              <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")} className="mr-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{workspace.name}</h1>
                <p className="text-sm text-gray-600">{workspace.description}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant={isLeader ? "default" : "secondary"}>{isLeader ? "Leader" : "Developer"}</Badge>
              {isLeader ? (
                <Button onClick={() => router.push(`/workspace/${params.id}/leader`)}>
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Leader Dashboard
                </Button>
              ) : (
                <Button onClick={() => router.push(`/workspace/${params.id}/developer`)}>
                  <User className="h-4 w-4 mr-2" />
                  My Dashboard
                </Button>
              )}
              {isLeader && (
                <Button variant="outline" size="sm" onClick={() => router.push(`/workspace/${params.id}/settings`)}>
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="github">GitHub</TabsTrigger>
            <TabsTrigger value="notion">Notion</TabsTrigger>
            <TabsTrigger value="members">Members</TabsTrigger>
            {isLeader && <TabsTrigger value="integrations">Integrations</TabsTrigger>}
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{tasks.length}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Team Members</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{workspace._count?.members + 1 || 1}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">GitHub Issues</CardTitle>
                  <Github className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{githubIssues.length}</div>
                  <p className="text-xs text-muted-foreground">
                    {isGitHubConnected ? "Synced with GitHub" : "Connect GitHub to sync"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Notion Pages</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{notionPages.length}</div>
                  <p className="text-xs text-muted-foreground">
                    {isNotionConnected ? "Synced with Notion" : "Connect Notion to sync"}
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest updates in your workspace</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  No recent activity. Start by creating tasks or inviting team members.
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tasks" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Tasks</h2>
              {isLeader && (
                <Button onClick={() => router.push(`/workspace/${params.id}/tasks/create`)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Task
                </Button>
              )}
            </div>

            {tasks.length > 0 ? (
              <KanbanBoard workspaceId={params.id} tasks={tasks} onTaskUpdate={handleTaskUpdate} />
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8 text-gray-500">
                    No tasks yet.{" "}
                    {isLeader ? "Create your first task to get started." : "Wait for your leader to assign tasks."}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="github" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">GitHub Integration</h2>
              {isLeader && !isGitHubConnected && (
                <Button onClick={connectGitHub}>
                  <Github className="h-4 w-4 mr-2" />
                  Connect GitHub
                </Button>
              )}
            </div>

            {isGitHubConnected ? (
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Connected Repository</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <a
                      href={workspace.githubRepoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-blue-600 hover:text-blue-800"
                    >
                      {workspace.githubRepoUrl.replace("https://github.com/", "")}
                      <ExternalLink className="h-4 w-4 ml-2" />
                    </a>
                  </CardContent>
                </Card>

                <div className="space-y-4">
                  <h3 className="font-medium">Recent Issues</h3>
                  {githubIssues.slice(0, 5).map((issue) => (
                    <Card key={issue.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium">{issue.title}</h4>
                            <div className="flex items-center space-x-4 mt-2">
                              <Badge variant={issue.state === "open" ? "default" : "secondary"}>{issue.state}</Badge>
                              <span className="text-sm text-gray-600">#{issue.number}</span>
                            </div>
                          </div>
                          <a
                            href={issue.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {githubIssues.length === 0 && (
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center py-8 text-gray-500">No GitHub issues found.</div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8">
                    <Github className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Connect GitHub</h3>
                    <p className="text-gray-600 mb-4">
                      Connect your GitHub repository to automatically create issues for new tasks and sync existing
                      issues.
                    </p>
                    {isLeader && (
                      <Button onClick={connectGitHub}>
                        <Github className="h-4 w-4 mr-2" />
                        Connect GitHub
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="notion" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Notion Integration</h2>
              {isLeader && !isNotionConnected && (
                <Button onClick={connectNotion}>
                  <FileText className="h-4 w-4 mr-2" />
                  Setup Notion
                </Button>
              )}
            </div>

            {isNotionConnected ? (
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Connected Database</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">Database ID: {workspace.notionDatabaseId}</p>
                  </CardContent>
                </Card>

                <div className="space-y-4">
                  <h3 className="font-medium">Recent Pages</h3>
                  {notionPages.slice(0, 5).map((page) => (
                    <Card key={page.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium">
                              {page.properties?.Name?.title?.[0]?.plain_text || "Untitled"}
                            </h4>
                            <div className="flex items-center space-x-4 mt-2">
                              {page.properties?.Status?.select && (
                                <Badge variant="outline">{page.properties.Status.select.name}</Badge>
                              )}
                              {page.properties?.Priority?.select && (
                                <Badge variant="secondary">{page.properties.Priority.select.name}</Badge>
                              )}
                            </div>
                          </div>
                          <a
                            href={page.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {notionPages.length === 0 && (
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center py-8 text-gray-500">No Notion pages found.</div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Setup Notion</h3>
                    <p className="text-gray-600 mb-4">
                      Connect your Notion database with a manual token to automatically create pages for new tasks and
                      sync existing pages.
                    </p>
                    {isLeader && (
                      <Button onClick={connectNotion}>
                        <FileText className="h-4 w-4 mr-2" />
                        Setup Notion
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="members" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Team Members</h2>
              {isLeader && (
                <Button onClick={() => router.push(`/workspace/${params.id}/invite`)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Invite Member
                </Button>
              )}
            </div>

            <div className="space-y-4">
              {/* Owner */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-medium">
                        {workspace.owner.firstName?.[0] || workspace.owner.email[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium">
                          {workspace.owner.firstName} {workspace.owner.lastName}
                        </p>
                        <p className="text-sm text-gray-600">{workspace.owner.email}</p>
                      </div>
                    </div>
                    <Badge>Leader</Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Members */}
              {workspace.members?.map((member) => (
                <Card key={member.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center text-gray-700 font-medium">
                          {member.user.firstName?.[0] || member.user.email[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium">
                            {member.user.firstName} {member.user.lastName}
                          </p>
                          <p className="text-sm text-gray-600">{member.user.email}</p>
                        </div>
                      </div>
                      <Badge variant="secondary">{member.role}</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {isLeader && (
            <TabsContent value="integrations" className="space-y-6">
              <h2 className="text-lg font-semibold">Integrations</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Github className="h-5 w-5 mr-2" />
                      GitHub
                    </CardTitle>
                    <CardDescription>Connect your GitHub repository to sync issues</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {isGitHubConnected ? (
                      <div className="space-y-2">
                        <div className="flex items-center text-green-600">
                          <span className="text-sm">✓ Connected</span>
                        </div>
                        <p className="text-sm text-gray-600">
                          {workspace.githubRepoUrl.replace("https://github.com/", "")}
                        </p>
                      </div>
                    ) : (
                      <Button onClick={connectGitHub} variant="outline" className="w-full bg-transparent">
                        Connect GitHub
                      </Button>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <FileText className="h-5 w-5 mr-2" />
                      Notion
                    </CardTitle>
                    <CardDescription>Connect your Notion database to sync tasks</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {isNotionConnected ? (
                      <div className="space-y-2">
                        <div className="flex items-center text-green-600">
                          <span className="text-sm">✓ Connected</span>
                        </div>
                        <p className="text-sm text-gray-600">Database ID: {workspace.notionDatabaseId}</p>
                      </div>
                    ) : (
                      <Button onClick={connectNotion} variant="outline" className="w-full bg-transparent">
                        Setup Notion
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          )}
        </Tabs>
      </main>
    </div>
  )
}
