"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  Github,
  FileText,
  ExternalLink,
  Calendar,
  Target,
  TrendingUp,
  User,
} from "lucide-react"
import { toast } from "sonner"

export default function DeveloperDashboardPage() {
  const params = useParams()
  const router = useRouter()
  
  const [workspace, setWorkspace] = useState(null)
  const [myTasks, setMyTasks] = useState([])
  const [allTasks, setAllTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchWorkspace()
    fetchTasks()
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

  const fetchTasks = async () => {
    try {
      const response = await fetch(`/api/workspaces/${params.id}/tasks/my`)
      const data = await response.json()

      if (response.ok) {
        setMyTasks(data.myTasks)
        setAllTasks(data.allTasks)
      }
    } catch (error) {
      console.error("Error fetching tasks:", error)
    }
  }

  const updateTaskStatus = async (taskId, newStatus) => {
    try {
      const response = await fetch(`/api/workspaces/${params.id}/tasks/${taskId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Task status updated successfully!",
        })
        fetchTasks() // Refresh tasks
      } else {
        const data = await response.json()
        toast({
          title: "Error",
          description: data.error || "Failed to update task status",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      })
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

  const completedTasks = myTasks.filter((task) => task.status === "DONE")
  const inProgressTasks = myTasks.filter((task) => task.status === "IN_PROGRESS")
  const todoTasks = myTasks.filter((task) => task.status === "TODO")
  const overdueTasks = myTasks.filter(
    (task) => task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "DONE",
  )

  const completionRate = myTasks.length > 0 ? (completedTasks.length / myTasks.length) * 100 : 0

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
                <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
                <p className="text-sm text-gray-600">{workspace.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary">Developer</Badge>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="my-tasks">My Tasks</TabsTrigger>
            <TabsTrigger value="team-tasks">Team Tasks</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Personal Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">My Tasks</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{myTasks.length}</div>
                  <p className="text-xs text-muted-foreground">
                    {todoTasks.length} pending, {completedTasks.length} completed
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
                  <CardTitle className="text-sm font-medium">In Progress</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{inProgressTasks.length}</div>
                  <p className="text-xs text-muted-foreground">Currently working on</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Overdue</CardTitle>
                  <Calendar className="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{overdueTasks.length}</div>
                  <p className="text-xs text-muted-foreground">Need attention</p>
                </CardContent>
              </Card>
            </div>

            {/* Current Tasks & Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Current Tasks</CardTitle>
                  <CardDescription>Tasks you're currently working on</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {inProgressTasks.length > 0 ? (
                    inProgressTasks.map((task) => (
                      <div key={task.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium text-sm">{task.title}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {task.priority}
                            </Badge>
                            {task.dueDate && (
                              <span className="text-xs text-gray-500 flex items-center">
                                <Calendar className="h-3 w-3 mr-1" />
                                {new Date(task.dueDate).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                        <Select value={task.status} onValueChange={(value) => updateTaskStatus(task.id, value)}>
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="TODO">To Do</SelectItem>
                            <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                            <SelectItem value="IN_REVIEW">In Review</SelectItem>
                            <SelectItem value="DONE">Done</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4 text-gray-500">No tasks in progress. Start working on a task!</div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Upcoming Tasks</CardTitle>
                  <CardDescription>Tasks assigned to you</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {todoTasks.slice(0, 5).map((task) => (
                    <div key={task.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{task.title}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {task.priority}
                          </Badge>
                          {task.dueDate && (
                            <span className="text-xs text-gray-500 flex items-center">
                              <Calendar className="h-3 w-3 mr-1" />
                              {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <Button size="sm" onClick={() => updateTaskStatus(task.id, "IN_PROGRESS")}>
                        Start
                      </Button>
                    </div>
                  ))}
                  {todoTasks.length === 0 && (
                    <div className="text-center py-4 text-gray-500">No pending tasks. Great job!</div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Recent Completions */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Completions</CardTitle>
                <CardDescription>Tasks you've completed recently</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {completedTasks.slice(0, 5).map((task) => (
                    <div key={task.id} className="flex items-center space-x-3">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <div className="flex-1">
                        <p className="font-medium text-sm">{task.title}</p>
                        <p className="text-xs text-gray-500">
                          Completed on {new Date(task.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        {task.githubIssueUrl && (
                          <a
                            href={task.githubIssueUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <Github className="h-4 w-4" />
                          </a>
                        )}
                        {task.notionUrl && (
                          <a
                            href={task.notionUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <FileText className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                  {completedTasks.length === 0 && (
                    <div className="text-center py-4 text-gray-500">No completed tasks yet. Keep working!</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="my-tasks" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">My Tasks</h2>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">{myTasks.length} total tasks</span>
              </div>
            </div>

            <div className="space-y-4">
              {myTasks.map((task) => (
                <Card key={task.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-medium">{task.title}</h3>
                          {task.githubIssueNumber && (
                            <a
                              href={task.githubIssueUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center text-blue-600 hover:text-blue-800"
                            >
                              <Github className="h-3 w-3 mr-1" />#{task.githubIssueNumber}
                              <ExternalLink className="h-3 w-3 ml-1" />
                            </a>
                          )}
                          {task.notionUrl && (
                            <a
                              href={task.notionUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center text-blue-600 hover:text-blue-800"
                            >
                              <FileText className="h-3 w-3 mr-1" />
                              Notion
                              <ExternalLink className="h-3 w-3 ml-1" />
                            </a>
                          )}
                        </div>
                        {task.description && <p className="text-sm text-gray-600 mb-3">{task.description}</p>}
                        <div className="flex items-center space-x-4">
                          <Badge variant="outline">{task.priority}</Badge>
                          <Badge variant="secondary">{task.status.replace("_", " ")}</Badge>
                          {task.dueDate && (
                            <span className="text-sm text-gray-600 flex items-center">
                              <Calendar className="h-3 w-3 mr-1" />
                              Due {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          )}
                          <span className="text-sm text-gray-600">
                            Created by {task.creator.firstName} {task.creator.lastName}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <Select value={task.status} onValueChange={(value) => updateTaskStatus(task.id, value)}>
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="TODO">To Do</SelectItem>
                            <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                            <SelectItem value="IN_REVIEW">In Review</SelectItem>
                            <SelectItem value="DONE">Done</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {myTasks.length === 0 && (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center py-8 text-gray-500">
                      No tasks assigned to you yet. Check back later!
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="team-tasks" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Team Tasks</h2>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">{allTasks.length} total tasks</span>
              </div>
            </div>

            <div className="space-y-4">
              {allTasks.map((task) => (
                <Card key={task.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-medium">{task.title}</h3>
                          {task.githubIssueNumber && (
                            <a
                              href={task.githubIssueUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center text-blue-600 hover:text-blue-800"
                            >
                              <Github className="h-3 w-3 mr-1" />#{task.githubIssueNumber}
                              <ExternalLink className="h-3 w-3 ml-1" />
                            </a>
                          )}
                          {task.notionUrl && (
                            <a
                              href={task.notionUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center text-blue-600 hover:text-blue-800"
                            >
                              <FileText className="h-3 w-3 mr-1" />
                              Notion
                              <ExternalLink className="h-3 w-3 ml-1" />
                            </a>
                          )}
                        </div>
                        {task.description && <p className="text-sm text-gray-600 mb-3">{task.description}</p>}
                        <div className="flex items-center space-x-4">
                          <Badge variant="outline">{task.priority}</Badge>
                          <Badge variant="secondary">{task.status.replace("_", " ")}</Badge>
                          {task.assignee ? (
                            <span className="text-sm text-gray-600 flex items-center">
                              <User className="h-3 w-3 mr-1" />
                              {task.assignee.firstName} {task.assignee.lastName}
                            </span>
                          ) : (
                            <span className="text-sm text-gray-500">Unassigned</span>
                          )}
                          {task.dueDate && (
                            <span className="text-sm text-gray-600 flex items-center">
                              <Calendar className="h-3 w-3 mr-1" />
                              Due {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {allTasks.length === 0 && (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center py-8 text-gray-500">No tasks in this workspace yet.</div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="activity" className="space-y-6">
            <h2 className="text-lg font-semibold">My Activity</h2>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Your recent task updates and completions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {myTasks
                    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
                    .slice(0, 10)
                    .map((task) => (
                      <div key={task.id} className="flex items-start space-x-3">
                        <div
                          className={`w-2 h-2 rounded-full mt-2 ${
                            task.status === "DONE"
                              ? "bg-green-500"
                              : task.status === "IN_PROGRESS"
                                ? "bg-blue-500"
                                : task.status === "IN_REVIEW"
                                  ? "bg-yellow-500"
                                  : "bg-gray-400"
                          }`}
                        ></div>
                        <div className="flex-1">
                          <p className="text-sm">
                            <span className="font-medium">{task.title}</span> -{" "}
                            {task.status.replace("_", " ").toLowerCase()}
                          </p>
                          <p className="text-xs text-gray-500">{new Date(task.updatedAt).toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  {myTasks.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      No activity yet. Start working on tasks to see your activity here.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
