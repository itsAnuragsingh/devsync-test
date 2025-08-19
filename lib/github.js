const GITHUB_API_BASE = "https://api.github.com"

export class GitHubAPI {
  constructor(accessToken) {
    this.accessToken = accessToken
  }

  async request(endpoint, options = {}) {
    const url = `${GITHUB_API_BASE}${endpoint}`
    const response = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        Accept: "application/vnd.github.v3+json",
        "Content-Type": "application/json",
        ...options.headers,
      },
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new Error(error.message || `GitHub API error: ${response.status}`)
    }

    return response.json()
  }

  async getUser() {
    return this.request("/user")
  }

  async getUserRepos() {
    return this.request("/user/repos?sort=updated&per_page=100")
  }

  async getRepo(owner, repo) {
    return this.request(`/repos/${owner}/${repo}`)
  }

  async getRepoIssues(owner, repo, state = "open") {
    return this.request(`/repos/${owner}/${repo}/issues?state=${state}&per_page=100`)
  }

  async createIssue(owner, repo, issueData) {
    return this.request(`/repos/${owner}/${repo}/issues`, {
      method: "POST",
      body: JSON.stringify(issueData),
    })
  }

  async updateIssue(owner, repo, issueNumber, issueData) {
    return this.request(`/repos/${owner}/${repo}/issues/${issueNumber}`, {
      method: "PATCH",
      body: JSON.stringify(issueData),
    })
  }

  async closeIssue(owner, repo, issueNumber) {
    return this.updateIssue(owner, repo, issueNumber, { state: "closed" })
  }

  static parseRepoUrl(repoUrl) {
    const match = repoUrl.match(/github\.com\/([^/]+)\/([^/]+)/)
    if (!match) return null
    return {
      owner: match[1],
      repo: match[2].replace(/\.git$/, ""),
    }
  }
}

export async function getGitHubAuthUrl(workspaceId) {
  const clientId = process.env.GITHUB_CLIENT_ID
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/github/callback`
  const state = workspaceId

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: "repo,user:email",
    state,
  })

  return `https://github.com/login/oauth/authorize?${params.toString()}`
}
