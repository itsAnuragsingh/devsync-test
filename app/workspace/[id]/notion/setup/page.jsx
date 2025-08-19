"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, FileText, Loader2, CheckCircle, Key } from "lucide-react"
import { toast } from "sonner"

export default function NotionSetupPage() {
  const params = useParams()
  const router = useRouter()
  
  const [notionToken, setNotionToken] = useState("")
  const [databases, setDatabases] = useState([])
  const [selectedDatabase, setSelectedDatabase] = useState("")
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [tokenValid, setTokenValid] = useState(false)

  const validateToken = async () => {
    if (!notionToken.trim()) {
      toast({
        title: "Error",
        description: "Please enter your Notion integration token",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/workspaces/${params.id}/notion/validate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token: notionToken,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setDatabases(data.databases)
        setTokenValid(true)
        toast({
          title: "Success",
          description: "Token validated! Select a database below.",
        })
      } else {
        toast({
          title: "Error",
          description: data.error || "Invalid token",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to validate token. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!selectedDatabase) {
      toast({
        title: "Error",
        description: "Please select a database",
        variant: "destructive",
      })
      return
    }

    setSaving(true)

    try {
      const response = await fetch(`/api/workspaces/${params.id}/notion/setup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token: notionToken,
          databaseId: selectedDatabase,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Success",
          description: "Notion integration configured successfully!",
        })
        router.push(`/workspace/${params.id}`)
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to configure Notion integration",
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
            <h1 className="text-2xl font-bold text-gray-900">Notion Setup</h1>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="h-5 w-5 mr-2" />
              Configure Notion Integration
            </CardTitle>
            <CardDescription>Enter your Notion integration token and select a database to sync tasks.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="token" className="flex items-center">
                  <Key className="h-4 w-4 mr-2" />
                  Notion Integration Token
                </Label>
                <Input
                  id="token"
                  type="password"
                  value={notionToken}
                  onChange={(e) => setNotionToken(e.target.value)}
                  placeholder="secret_..."
                  disabled={tokenValid}
                />
                <p className="text-sm text-gray-600">
                  Create an integration at{" "}
                  <a
                    href="https://www.notion.so/my-integrations"
                    target="_blank"
                    className="text-blue-600 hover:underline"
                    rel="noreferrer"
                  >
                    notion.so/my-integrations
                  </a>{" "}
                  and copy the token here.
                </p>
              </div>

              {!tokenValid && (
                <Button onClick={validateToken} disabled={loading || !notionToken.trim()}>
                  {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Validate Token
                </Button>
              )}
            </div>

            {tokenValid && (
              <>
                <div className="flex items-center space-x-2 text-green-600">
                  <CheckCircle className="h-5 w-5" />
                  <span>Token validated successfully</span>
                </div>

                <div className="space-y-2">
                  <Label>Select Database</Label>
                  <Select value={selectedDatabase} onValueChange={setSelectedDatabase}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a database" />
                    </SelectTrigger>
                    <SelectContent>
                      {databases.map((database) => (
                        <SelectItem key={database.id} value={database.id}>
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">{database.title?.[0]?.plain_text || "Untitled"}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-gray-600">
                    This database will be used to create and sync Notion pages with your workspace tasks.
                  </p>
                </div>

                <div className="flex justify-end space-x-4">
                  <Button variant="outline" onClick={() => router.push(`/workspace/${params.id}`)}>
                    Skip for Now
                  </Button>
                  <Button onClick={handleSave} disabled={saving || !selectedDatabase}>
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
