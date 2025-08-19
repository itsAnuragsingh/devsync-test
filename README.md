# TaskFlow - Project Management with GitHub & Notion Integration

A production-ready project management application built with Next.js that seamlessly integrates with GitHub and Notion for comprehensive team collaboration.

## ✨ Features

- 🔐 **Secure Authentication** with Clerk
- 🗂️ **Role-Based Dashboards** (Team Leader & Developer views)
- 📋 **Kanban Task Management** with drag-and-drop functionality
- 🔗 **GitHub Integration** via OAuth (repos, issues, PRs, commits)
- 📝 **Notion Integration** with guided setup (tasks, databases)
- ⚡ **Real-time Synchronization** across all platforms
- 🎨 **Modern UI** with Tailwind CSS and Radix UI components

## 🚀 Quick Start

1. **Install dependencies:**
```bash
npm install
```

2. **Set up environment variables:**
Create a `.env.local` file with your Clerk and GitHub OAuth credentials (see SETUP.md for details)

3. **Run the development server:**
```bash
npm run dev
```

4. **Open the app:**
Visit [http://localhost:3000](http://localhost:3000) and complete the onboarding process

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Privacy Policy {#privacy}

TaskFlow is a project management application that integrates with GitHub and Notion to help teams manage their projects efficiently.

**Data Collection:**
- We use Clerk for authentication and only store your email and name
- GitHub integration accesses your repositories, issues, and pull requests with your explicit permission
- Notion integration accesses databases you specifically share with the TaskFlow integration
- All data is stored locally in your browser and synced with your connected services

**Data Usage:**
- Your data is used solely to provide the TaskFlow service functionality
- We do not sell, share, or monetize your personal data
- You can disconnect integrations and delete your account at any time

**Security:**
- All integrations use OAuth 2.0 for secure authentication
- Tokens are stored securely and encrypted
- We follow industry best practices for data protection

## Terms of Use {#terms}

**Acceptance of Terms:**
By using TaskFlow, you agree to these terms of service.

**Service Description:**
TaskFlow is a free, open-source project management tool that integrates with GitHub and Notion.

**User Responsibilities:**
- You are responsible for maintaining the security of your account
- You must not use the service for any illegal or unauthorized purpose
- You must not violate any laws in your jurisdiction while using the service

**Service Availability:**
- We provide the service "as is" without warranties
- We may modify or discontinue the service at any time
- We are not liable for any damages arising from use of the service

**Contact:**
For questions about privacy or terms, please create an issue on this GitHub repository.
