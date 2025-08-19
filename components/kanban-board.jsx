"use client"

import { useState, useEffect } from "react"
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Calendar, Github, FileText } from "lucide-react"
import { toast } from "sonner"

const statusColumns = {
  TODO: { title: "To Do", color: "bg-gray-100" },
  IN_PROGRESS: { title: "In Progress", color: "bg-blue-100" },
  IN_REVIEW: { title: "In Review", color: "bg-yellow-100" },
  DONE: { title: "Done", color: "bg-green-100" },
}

const priorityColors = {
  LOW: "bg-green-100 text-green-800",
  MEDIUM: "bg-yellow-100 text-yellow-800",
  HIGH: "bg-orange-100 text-orange-800",
  URGENT: "bg-red-100 text-red-800",
}

export default function KanbanBoard({ workspaceId, tasks, onTaskUpdate }) {
  const [columns, setColumns] = useState({})

  useEffect(() => {
    // Group tasks by status
    const groupedTasks = Object.keys(statusColumns).reduce((acc, status) => {
      acc[status] = tasks.filter((task) => task.status === status)
      return acc
    }, {})
    setColumns(groupedTasks)
  }, [tasks])

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result

    if (!destination) return

    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return
    }

    const task = tasks.find((t) => t.id === draggableId)
    if (!task) return

    // Update task status
    const newStatus = destination.droppableId

    try {
      const response = await fetch(`/api/workspaces/${workspaceId}/tasks/${task.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      })

      if (response.ok) {
        // Update local state
        const newColumns = { ...columns }

        // Remove from source
        newColumns[source.droppableId] = newColumns[source.droppableId].filter((t) => t.id !== draggableId)

        // Add to destination
        const updatedTask = { ...task, status: newStatus }
        newColumns[destination.droppableId].splice(destination.index, 0, updatedTask)

        setColumns(newColumns)

        if (onTaskUpdate) {
          onTaskUpdate(updatedTask)
        }

        toast.success("Task Updated", {
          description: `Task moved to ${statusColumns[newStatus].title}`,
        })
      } else {
        toast.error("Error", {
          description: "Failed to update task status",
        })
      }
    } catch (error) {
      toast.error("Error", {
        description: "Something went wrong",
      })
    }
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Object.entries(statusColumns).map(([status, config]) => (
          <div key={status} className="space-y-4">
            <div className={`p-4 rounded-lg ${config.color}`}>
              <h3 className="font-semibold text-gray-900">{config.title}</h3>
              <p className="text-sm text-gray-600">{columns[status]?.length || 0} tasks</p>
            </div>

            <Droppable droppableId={status}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`min-h-[200px] space-y-3 p-2 rounded-lg transition-colors ${
                    snapshot.isDraggingOver ? "bg-blue-50" : "bg-transparent"
                  }`}
                >
                  {columns[status]?.map((task, index) => (
                    <Draggable key={task.id} draggableId={task.id} index={index}>
                      {(provided, snapshot) => (
                        <Card
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={`cursor-grab active:cursor-grabbing transition-shadow ${
                            snapshot.isDragging ? "shadow-lg rotate-2" : "hover:shadow-md"
                          }`}
                        >
                          <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium line-clamp-2">{task.title}</CardTitle>
                          </CardHeader>
                          <CardContent className="pt-0 space-y-3">
                            {task.description && (
                              <p className="text-xs text-gray-600 line-clamp-2">{task.description}</p>
                            )}

                            <div className="flex items-center justify-between">
                              <Badge className={`text-xs ${priorityColors[task.priority]}`}>{task.priority}</Badge>

                              {task.assignee && (
                                <Avatar className="h-6 w-6">
                                  <AvatarImage src={task.assignee.imageUrl || "/placeholder.svg"} />
                                  <AvatarFallback className="text-xs">
                                    {task.assignee.firstName?.[0]}
                                    {task.assignee.lastName?.[0]}
                                  </AvatarFallback>
                                </Avatar>
                              )}
                            </div>

                            <div className="flex items-center justify-between text-xs text-gray-500">
                              <div className="flex items-center space-x-2">
                                {task.githubIssueUrl && (
                                  <a
                                    href={task.githubIssueUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-gray-600 hover:text-gray-900"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <Github className="h-3 w-3" />
                                  </a>
                                )}
                                {task.notionUrl && (
                                  <a
                                    href={task.notionUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-gray-600 hover:text-gray-900"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <FileText className="h-3 w-3" />
                                  </a>
                                )}
                              </div>

                              {task.dueDate && (
                                <div className="flex items-center space-x-1">
                                  <Calendar className="h-3 w-3" />
                                  <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  )
}
