"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft, Loader2, Github, FileText } from "lucide-react"
import { toast } from "sonner"

export default function CreateTaskPage() {
  const params = useParams()
  const router = useRouter()

  const [loading, setLoading] = useState(false)
  const [createGitHubIssue, setCreateGitHubIssue] = useState(true)
  const [createNotionPage, setCreateNotionPage] = useState(true)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
    dueDate: "",
    assigneeId: "",
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(`/api/workspaces/${params.id}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          createGitHubIssue,
          createNotionPage,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        let message = "Task created successfully!"
        if (createGitHubIssue && createNotionPage) {
          message = "Task created with GitHub issue and Notion page!"
        } else if (createGitHubIssue) {
          message = "Task created with GitHub issue!"
        } else if (createNotionPage) {
          message = "Task created with Notion page!"
        }

        toast({
          title: "Success",
          description: message,
        })
        router.push(`/workspace/${params.id}`)
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to create task",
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

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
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
            <h1 className="text-2xl font-bold text-gray-900">Create Task</h1>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle>New Task</CardTitle>
            <CardDescription>
              Create a new task for your team. Optionally create GitHub issues and Notion pages automatically.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Task Title *</Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter task title"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the task (optional)"
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={formData.priority}
                    onValueChange={(value) => setFormData({ ...formData, priority: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Low</SelectItem>
                      <SelectItem value="MEDIUM">Medium</SelectItem>
                      <SelectItem value="HIGH">High</SelectItem>
                      <SelectItem value="URGENT">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dueDate">Due Date</Label>
                  <Input id="dueDate" name="dueDate" type="date" value={formData.dueDate} onChange={handleChange} />
                </div>
              </div>

              <div className="space-y-4">
                <Label>Integration Options</Label>

                <div className="flex items-center space-x-2">
                  <Checkbox id="createGitHubIssue" checked={createGitHubIssue} onCheckedChange={setCreateGitHubIssue} />
                  <Label htmlFor="createGitHubIssue" className="flex items-center space-x-2">
                    <Github className="h-4 w-4" />
                    <span>Create GitHub issue automatically</span>
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox id="createNotionPage" checked={createNotionPage} onCheckedChange={setCreateNotionPage} />
                  <Label htmlFor="createNotionPage" className="flex items-center space-x-2">
                    <FileText className="h-4 w-4" />
                    <span>Create Notion page automatically</span>
                  </Label>
                </div>
              </div>

              <div className="flex justify-end space-x-4">
                <Button type="button" variant="outline" onClick={() => router.push(`/workspace/${params.id}`)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading || !formData.title.trim()}>
                  {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Create Task
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
