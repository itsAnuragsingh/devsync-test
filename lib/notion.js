import { Client } from "@notionhq/client"

export const createNotionClient = (accessToken) => {
  return new Client({
    auth: accessToken,
  })
}

export const getDatabases = async (accessToken) => {
  try {
    const notion = createNotionClient(accessToken)
    const response = await notion.search({
      filter: {
        property: "object",
        value: "database",
      },
    })
    return response
  } catch (error) {
    throw new Error(`Failed to fetch databases: ${error.message}`)
  }
}

export const getDatabase = async (accessToken, databaseId) => {
  try {
    const notion = createNotionClient(accessToken)
    return await notion.databases.retrieve({
      database_id: databaseId,
    })
  } catch (error) {
    throw new Error(`Failed to fetch database: ${error.message}`)
  }
}

export const getDatabasePages = async (accessToken, databaseId, filter = {}) => {
  try {
    const notion = createNotionClient(accessToken)
    const query = {
      database_id: databaseId,
      ...filter,
    }

    const response = await notion.databases.query(query)

    const tasks = response.results.map((page) => ({
      id: page.id,
      notionId: page.id,
      title: page.properties.Name?.title?.[0]?.text?.content || "Untitled",
      description: page.properties.Description?.rich_text?.[0]?.text?.content || "",
      status: page.properties.Status?.select?.name?.toLowerCase().replace(" ", "_") || "todo",
      priority: page.properties.Priority?.select?.name?.toLowerCase() || "medium",
      dueDate: page.properties["Due Date"]?.date?.start || null,
      assignee: page.properties.Assignee?.people?.[0]?.name || null,
      createdAt: page.created_time,
      updatedAt: page.last_edited_time,
      url: page.url,
    }))

    return { results: tasks, has_more: response.has_more, next_cursor: response.next_cursor }
  } catch (error) {
    throw new Error(`Failed to fetch pages: ${error.message}`)
  }
}

export const createNotionPage = async (accessToken, databaseId, task) => {
  try {
    const notion = createNotionClient(accessToken)
    const properties = formatTaskProperties(task)

    const response = await notion.pages.create({
      parent: {
        database_id: databaseId,
      },
      properties,
    })

    return response
  } catch (error) {
    throw new Error(`Failed to create page: ${error.message}`)
  }
}

export const updateNotionPage = async (accessToken, pageId, task) => {
  try {
    const notion = createNotionClient(accessToken)
    const properties = formatTaskProperties(task)

    const response = await notion.pages.update({
      page_id: pageId,
      properties,
    })

    return response
  } catch (error) {
    throw new Error(`Failed to update page: ${error.message}`)
  }
}

export const updateNotionPageStatus = async (accessToken, pageId, status) => {
  try {
    const notion = createNotionClient(accessToken)

    // Status mapping from internal status to Notion status
    const statusMap = {
      TODO: "To Do",
      IN_PROGRESS: "In Progress",
      IN_REVIEW: "In Review",
      DONE: "Done",
    }

    const response = await notion.pages.update({
      page_id: pageId,
      properties: {
        Status: {
          select: {
            name: statusMap[status] || "To Do",
          },
        },
      },
    })

    return response
  } catch (error) {
    throw new Error(`Failed to update page status: ${error.message}`)
  }
}

export const getNotionPage = async (accessToken, pageId) => {
  try {
    const notion = createNotionClient(accessToken)
    const page = await notion.pages.retrieve({
      page_id: pageId,
    })

    return {
      id: page.id,
      notionId: page.id,
      title: page.properties.Name?.title?.[0]?.text?.content || "Untitled",
      description: page.properties.Description?.rich_text?.[0]?.text?.content || "",
      status: page.properties.Status?.select?.name?.toLowerCase().replace(" ", "_") || "todo",
      priority: page.properties.Priority?.select?.name?.toLowerCase() || "medium",
      dueDate: page.properties["Due Date"]?.date?.start || null,
      assignee: page.properties.Assignee?.people?.[0]?.name || null,
      createdAt: page.created_time,
      updatedAt: page.last_edited_time,
      url: page.url,
    }
  } catch (error) {
    throw new Error(`Failed to fetch page: ${error.message}`)
  }
}

export const validateNotionToken = async (accessToken) => {
  try {
    const notion = createNotionClient(accessToken)
    // Test the token by searching for databases
    await notion.search({
      filter: {
        property: "object",
        value: "database",
      },
      page_size: 1,
    })
    return true
  } catch (error) {
    return false
  }
}

export const formatTaskProperties = (task) => {
  const properties = {
    Name: {
      title: [
        {
          text: {
            content: task.title || "Untitled Task",
          },
        },
      ],
    },
  }

  // Status mapping
  if (task.status) {
    const statusMap = {
      todo: "To Do",
      in_progress: "In Progress",
      in_review: "In Review",
      done: "Done",
    }
    properties.Status = {
      select: {
        name: statusMap[task.status] || "To Do",
      },
    }
  }

  // Priority mapping
  if (task.priority) {
    const priorityMap = {
      low: "Low",
      medium: "Medium",
      high: "High",
      urgent: "Urgent",
    }
    properties.Priority = {
      select: {
        name: priorityMap[task.priority] || "Medium",
      },
    }
  }

  // Description
  if (task.description) {
    properties.Description = {
      rich_text: [
        {
          text: {
            content: task.description,
          },
        },
      ],
    }
  }

  // Due date
  if (task.dueDate) {
    properties["Due Date"] = {
      date: {
        start: task.dueDate,
      },
    }
  }

  // Assignee (if provided as email or name)
  if (task.assigneeEmail) {
    properties.Assignee = {
      people: [
        {
          object: "user",
          id: task.assigneeEmail, // This should be a Notion user ID in practice
        },
      ],
    }
  }

  return properties
}

export const syncNotionTasks = async (accessToken, databaseId, workspaceId) => {
  try {
    const { results: notionTasks } = await getDatabasePages(accessToken, databaseId)

    // This would typically update your local database
    // For now, just return the formatted tasks
    return notionTasks.map((task) => ({
      ...task,
      workspaceId,
      source: "notion",
    }))
  } catch (error) {
    throw new Error(`Failed to sync Notion tasks: ${error.message}`)
  }
}
