"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import {
  ArrowLeft,
  Users,
  Plus,
  Github,
  FileText,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Settings,
  BarChart3,
  Calendar,
  Target,
} from "lucide-react"
import { toast } from "sonner"

export default function LeaderDashboardPage() {
  const params = useParams()
  const router = useRouter()
  
  const [workspace, setWorkspace] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [tasks, setTasks] = useState([])
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchWorkspace()
    fetchAnalytics()
    fetchTasks()
    fetchMembers()
  }, [params.id])

  const fetchWorkspace = async () => {
    try {
      const response = await fetch(`/api/workspaces/${params.id}`)
      const data = await response.json()

      if (response.ok) {
        setWorkspace(data.workspace)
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

  const fetchAnalytics = async () => {
    try {
      const response = await fetch(`/api/workspaces/${params.id}/analytics`)
      const data = await response.json()

      if (response.ok) {
        setAnalytics(data.analytics)
      }
    } catch (error) {
      console.error("Error fetching analytics:", error)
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

  const fetchMembers = async () => {
    try {
      const response = await fetch(`/api/workspaces/${params.id}/members`)
      const data = await response.json()

      if (response.ok) {
        setMembers(data.members)
      }
    } catch (error) {
      console.error("Error fetching members:", error)
    }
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

  const tasksByStatus = tasks.reduce((acc, task) => {
    acc[task.status] = (acc[task.status] || 0) + 1
    return acc
  }, {})

  const completionRate = tasks.length > 0 ? ((tasksByStatus.DONE || 0) / tasks.length) * 100 : 0
  const overdueTasks = tasks.filter(
    (task) => task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "DONE",
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center">
              <Button variant="ghost" size="sm" onClick={() => router.push(`/workspace/${params.id}`)} className="mr-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Workspace
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Leader Dashboard</h1>
                <p className="text-sm text-gray-600">{workspace.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button onClick={() => router.push(`/workspace/${params.id}/tasks/create`)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Task
              </Button>
              <Button variant="outline" onClick={() => router.push(`/workspace/${params.id}/settings`)}>
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="team">Team Management</TabsTrigger>
            <TabsTrigger value="tasks">Task Management</TabsTrigger>
            <TabsTrigger value="integrations">Integrations</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{tasks.length}</div>
                  <p className="text-xs text-muted-foreground">
                    {tasksByStatus.TODO || 0} pending, {tasksByStatus.DONE || 0} completed
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{completionRate.toFixed(1)}%</div>
                  <Progress value={completionRate} className="mt-2" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Team Members</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{members.length + 1}</div>
                  <p className="text-xs text-muted-foreground">
                    {members.filter((m) => m.role === "LEADER").length + 1} leaders,{" "}
                    {members.filter((m) => m.role === "DEVELOPER").length} developers
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Overdue Tasks</CardTitle>
                  <AlertCircle className="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{overdueTasks.length}</div>
                  <p className="text-xs text-muted-foreground">Require immediate attention</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity & Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Tasks</CardTitle>
                  <CardDescription>Latest task updates in your workspace</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {tasks.slice(0, 5).map((task) => (
                    <div key={task.id} className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{task.title}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {task.priority}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {task.status.replace("_", " ")}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-xs text-gray-500">{new Date(task.createdAt).toLocaleDateString()}</div>
                    </div>
                  ))}
                  {tasks.length === 0 && (
                    <div className="text-center py-4 text-gray-500">
                      No tasks yet. Create your first task to get started.
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Common management tasks</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    onClick={() => router.push(`/workspace/${params.id}/tasks/create`)}
                    className="w-full justify-start"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create New Task
                  </Button>
                  <Button
                    onClick={() => router.push(`/workspace/${params.id}/invite`)}
                    variant="outline"
                    className="w-full justify-start"
                  >
                    <Users className="h-4 w-4 mr-2" />
                    Invite Team Member
                  </Button>
                  <Button
                    onClick={() => router.push(`/workspace/${params.id}/github/setup`)}
                    variant="outline"
                    className="w-full justify-start"
                  >
                    <Github className="h-4 w-4 mr-2" />
                    Configure GitHub
                  </Button>
                  <Button
                    onClick={() => router.push(`/workspace/${params.id}/notion/setup`)}
                    variant="outline"
                    className="w-full justify-start"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Configure Notion
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Integration Status */}
            <Card>
              <CardHeader>
                <CardTitle>Integration Status</CardTitle>
                <CardDescription>Connected services and their status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Github className="h-5 w-5" />
                      <div>
                        <p className="font-medium">GitHub</p>
                        <p className="text-sm text-gray-600">Repository integration</p>
                      </div>
                    </div>
                    <Badge variant={workspace.githubRepoUrl ? "default" : "secondary"}>
                      {workspace.githubRepoUrl ? "Connected" : "Not Connected"}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-5 w-5" />
                      <div>
                        <p className="font-medium">Notion</p>
                        <p className="text-sm text-gray-600">Database integration</p>
                      </div>
                    </div>
                    <Badge variant={workspace.notionDatabaseId ? "default" : "secondary"}>
                      {workspace.notionDatabaseId ? "Connected" : "Not Connected"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="h-5 w-5 mr-2" />
                    Task Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(tasksByStatus).map(([status, count]) => (
                      <div key={status} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{status.replace("_", " ")}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full"
                              style={{ width: `${(count / tasks.length) * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600">{count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Clock className="h-5 w-5 mr-2" />
                    Priority Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {["URGENT", "HIGH", "MEDIUM", "LOW"].map((priority) => {
                      const count = tasks.filter((task) => task.priority === priority).length
                      return (
                        <div key={priority} className="flex items-center justify-between">
                          <span className="text-sm font-medium">{priority}</span>
                          <div className="flex items-center space-x-2">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${
                                  priority === "URGENT"
                                    ? "bg-red-500"
                                    : priority === "HIGH"
                                      ? "bg-orange-500"
                                      : priority === "MEDIUM"
                                        ? "bg-yellow-500"
                                        : "bg-green-500"
                                }`}
                                style={{ width: `${tasks.length > 0 ? (count / tasks.length) * 100 : 0}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-600">{count}</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Team Performance</CardTitle>
                <CardDescription>Individual member task completion rates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[workspace.owner, ...members.map((m) => m.user)].map((member) => {
                    const memberTasks = tasks.filter((task) => task.assigneeId === member.id)
                    const completedTasks = memberTasks.filter((task) => task.status === "DONE")
                    const completionRate =
                      memberTasks.length > 0 ? (completedTasks.length / memberTasks.length) * 100 : 0

                    return (
                      <div key={member.id} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-sm font-medium">
                            {member.firstName?.[0] || member.email[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium">
                              {member.firstName} {member.lastName}
                            </p>
                            <p className="text-sm text-gray-600">{memberTasks.length} tasks assigned</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-green-500 h-2 rounded-full"
                              style={{ width: `${completionRate}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600">{completionRate.toFixed(0)}%</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="team" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Team Management</h2>
              <Button onClick={() => router.push(`/workspace/${params.id}/invite`)}>
                <Plus className="h-4 w-4 mr-2" />
                Invite Member
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Team Members</CardTitle>
                  <CardDescription>Manage your workspace team</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Owner */}
                  <div className="flex items-center justify-between p-4 border rounded-lg">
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
                    <Badge>Owner</Badge>
                  </div>

                  {/* Members */}
                  {members.map((member) => (
                    <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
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
                      <div className="flex items-center space-x-2">
                        <Badge variant="secondary">{member.role}</Badge>
                        <Button variant="ghost" size="sm">
                          <Settings className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Team Activity</CardTitle>
                  <CardDescription>Recent team member activities</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {tasks.slice(0, 5).map((task) => (
                      <div key={task.id} className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                        <div className="flex-1">
                          <p className="text-sm">
                            <span className="font-medium">{task.creator.firstName}</span> created task "{task.title}"
                          </p>
                          <p className="text-xs text-gray-500">{new Date(task.createdAt).toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="tasks" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Task Management</h2>
              <Button onClick={() => router.push(`/workspace/${params.id}/tasks/create`)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Task
              </Button>
            </div>

            {/* Task Filters */}
            <Card>
              <CardHeader>
                <CardTitle>Task Overview</CardTitle>
                <CardDescription>Manage and track all workspace tasks</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {tasks.map((task) => (
                    <div key={task.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-medium">{task.title}</h3>
                          {task.githubIssueNumber && (
                            <Badge variant="outline" className="text-xs">
                              GitHub #{task.githubIssueNumber}
                            </Badge>
                          )}
                          {task.notionPageId && (
                            <Badge variant="outline" className="text-xs">
                              Notion
                            </Badge>
                          )}
                        </div>
                        {task.description && <p className="text-sm text-gray-600 mb-2">{task.description}</p>}
                        <div className="flex items-center space-x-4">
                          <Badge variant="outline">{task.priority}</Badge>
                          <Badge variant="secondary">{task.status.replace("_", " ")}</Badge>
                          {task.assignee && (
                            <span className="text-sm text-gray-600">
                              Assigned to {task.assignee.firstName} {task.assignee.lastName}
                            </span>
                          )}
                          {task.dueDate && (
                            <span className="text-sm text-gray-600 flex items-center">
                              <Calendar className="h-3 w-3 mr-1" />
                              {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Settings className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  {tasks.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      No tasks yet. Create your first task to get started.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="integrations" className="space-y-6">
            <h2 className="text-lg font-semibold">Integration Management</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Github className="h-5 w-5 mr-2" />
                    GitHub Integration
                  </CardTitle>
                  <CardDescription>Manage GitHub repository connection</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {workspace.githubRepoUrl ? (
                    <div className="space-y-2">
                      <div className="flex items-center text-green-600">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        <span className="text-sm">Connected</span>
                      </div>
                      <p className="text-sm text-gray-600">
                        Repository: {workspace.githubRepoUrl.replace("https://github.com/", "")}
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/workspace/${params.id}/github/setup`)}
                      >
                        Reconfigure
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center text-gray-500">
                        <AlertCircle className="h-4 w-4 mr-2" />
                        <span className="text-sm">Not Connected</span>
                      </div>
                      <p className="text-sm text-gray-600">Connect GitHub to automatically create issues for tasks</p>
                      <Button onClick={() => router.push(`/workspace/${params.id}/github/setup`)}>
                        Connect GitHub
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileText className="h-5 w-5 mr-2" />
                    Notion Integration
                  </CardTitle>
                  <CardDescription>Manage Notion database connection</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {workspace.notionDatabaseId ? (
                    <div className="space-y-2">
                      <div className="flex items-center text-green-600">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        <span className="text-sm">Connected</span>
                      </div>
                      <p className="text-sm text-gray-600">Database ID: {workspace.notionDatabaseId}</p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/workspace/${params.id}/notion/setup`)}
                      >
                        Reconfigure
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center text-gray-500">
                        <AlertCircle className="h-4 w-4 mr-2" />
                        <span className="text-sm">Not Connected</span>
                      </div>
                      <p className="text-sm text-gray-600">Connect Notion to automatically create pages for tasks</p>
                      <Button onClick={() => router.push(`/workspace/${params.id}/notion/setup`)}>
                        Connect Notion
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
