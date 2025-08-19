# TaskFlow Setup Guide

## 🚀 Production-Ready Project Management Application

This guide will help you set up TaskFlow, a comprehensive project management application with GitHub and Notion integration.

## 📋 Prerequisites

- Node.js 18+ and npm
- GitHub account
- Notion account
- Vercel or similar hosting platform (for deployment)

## 🔧 1. Environment Setup

1. **Clone the repository and install dependencies:**
```bash
git clone <your-repo-url>
cd statuscode2
npm install
```

2. **Create environment file:**
Copy `.env.local` and fill in your credentials:

```bash
# Clerk Authentication (Get from https://dashboard.clerk.dev)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_publishable_key
CLERK_SECRET_KEY=sk_test_your_secret_key

# Clerk URLs
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/

# GitHub OAuth App (Create at https://github.com/settings/applications/new)
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret

# Notion OAuth App (Create at https://www.notion.so/my-integrations)
NOTION_CLIENT_ID=your_notion_client_id
NOTION_CLIENT_SECRET=your_notion_client_secret

# App URLs
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 🔑 2. Authentication Setup

### Clerk Setup
1. Go to [Clerk Dashboard](https://dashboard.clerk.dev)
2. Create a new application
3. Copy the publishable key and secret key to your `.env.local`
4. Configure sign-in/sign-up pages in Clerk dashboard

### GitHub OAuth Setup
1. Go to [GitHub Settings > Developer settings > OAuth Apps](https://github.com/settings/applications/new)
2. Create a new OAuth App with these settings:
   - **Application name**: TaskFlow
   - **Homepage URL**: `http://localhost:3000` (for development)
   - **Authorization callback URL**: `http://localhost:3000/api/auth/github/callback`
3. Copy Client ID and Client Secret to your `.env.local`

### Notion Integration Setup (Simple Approach)
1. Go to [Notion Integrations](https://www.notion.so/my-integrations)
2. Create a new **Internal integration** with these settings:
   - **Name**: TaskFlow Integration
   - **Associated workspace**: Your workspace
   - **Type**: Internal integration (much simpler!)
3. Copy the **Internal Integration Token**
4. Users will paste this token during onboarding (guided step-by-step)
5. Share your Notion database with the integration

## 🚀 3. Running the Application

### Development Mode
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

### Production Build
```bash
npm run build
npm start
```

## 📱 4. Using the Application

### For Team Leaders:
1. **Sign up/Sign in** with Clerk authentication
2. **Choose "Team Leader"** role during onboarding
3. **Connect GitHub** - OAuth flow will authorize repository access
4. **Connect Notion** - OAuth flow will authorize workspace access
5. **Create your first project** and start managing tasks

### For Developers:
1. **Sign up/Sign in** with Clerk authentication
2. **Choose "Developer"** role during onboarding
3. **Connect integrations** (same as leaders)
4. **Access developer dashboard** with your assigned tasks

### Key Features:
- ✅ **Kanban Board**: Drag-and-drop task management
- ✅ **GitHub Integration**: Sync with repositories, issues, and PRs
- ✅ **Notion Integration**: Sync tasks with Notion databases
- ✅ **Real-time Updates**: Live synchronization across team members
- ✅ **Role-based Access**: Different dashboards for leaders and developers
- ✅ **OAuth Security**: No manual token management required

## 🌐 5. Deployment

### Vercel Deployment
1. **Install Vercel CLI:**
```bash
npm i -g vercel
```

2. **Deploy to Vercel:**
```bash
vercel
```

3. **Set Environment Variables:**
In Vercel dashboard, add all environment variables from your `.env.local`

4. **Update OAuth Redirect URLs:**
   - GitHub: Update callback URL to `https://your-app.vercel.app/api/auth/github/callback`
   - Notion: Update redirect URL to `https://your-app.vercel.app/api/auth/notion/callback`
   - Update `NEXT_PUBLIC_APP_URL` to your production URL

### Other Platforms
The app can be deployed to any Node.js hosting platform:
- Netlify
- Railway
- Render
- AWS Amplify
- DigitalOcean App Platform

## 🔧 6. API Routes Overview

### GitHub Integration
- `POST /api/github/repos` - Fetch user repositories
- `POST /api/github/commits` - Get repository commits
- `POST /api/github/issues` - Fetch repository issues
- `POST /api/github/pull-requests` - Get pull requests

### Notion Integration
- `POST /api/notion/pages` - Fetch workspace databases
- `POST /api/notion/fetch-tasks` - Get tasks from database
- `POST /api/notion/sync-task` - Create/update/archive tasks

### OAuth Authentication
- `GET /api/auth/github?action=authorize` - GitHub OAuth initiation
- `GET /api/auth/github/callback` - GitHub OAuth callback
- `GET /api/auth/notion?action=authorize` - Notion OAuth initiation
- `GET /api/auth/notion/callback` - Notion OAuth callback

## 🛠️ 7. Troubleshooting

### Common Issues:

**401 Unauthorized Errors:**
- Verify your OAuth app credentials
- Check redirect URLs match exactly
- Ensure tokens are properly configured

**GitHub API Rate Limits:**
- GitHub allows 5,000 requests per hour for authenticated requests
- Consider implementing caching for production use

**Notion API Limits:**
- Notion has rate limits of 3 requests per second
- The app handles this automatically with proper error handling

**LocalStorage Issues:**
- Clear browser storage if you encounter persistent issues
- Use browser dev tools to inspect stored data

### Development Tips:
- Use browser dev tools to monitor API requests
- Check console for detailed error messages
- Verify environment variables are loaded correctly

## 📚 8. Architecture Overview

### Tech Stack:
- **Frontend**: Next.js 15, React 19, Tailwind CSS
- **Authentication**: Clerk
- **UI Components**: Radix UI + Shadcn/ui
- **State Management**: React hooks + localStorage
- **APIs**: GitHub REST API, Notion API

### Security Features:
- OAuth 2.0 for secure integrations
- User-specific token isolation
- Secure token storage and refresh
- Role-based access control

## 🤝 9. Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 10. License

This project is licensed under the MIT License.

---

## 🆘 Need Help?

If you encounter any issues during setup:
1. Check the troubleshooting section above
2. Verify all environment variables are set correctly
3. Ensure OAuth apps are configured properly
4. Check the console for error messages

**The application is now production-ready with:**
- ✅ Proper OAuth authentication
- ✅ Secure token management
- ✅ Complete API integration
- ✅ Professional UI/UX
- ✅ Role-based dashboards
- ✅ Real-time synchronization
