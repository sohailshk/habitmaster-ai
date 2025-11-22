# HabitX-Prime Setup Guide

## 🎯 Overview

HabitX-Prime is a science-based habit tracking application built with React, TypeScript, Express, and PostgreSQL. This guide will help you set up and run the application on your Windows machine.

## 📋 Prerequisites

Before starting, ensure you have the following installed:

1. **Node.js** (v18 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **npm** (comes with Node.js)
   - Verify installation: `npm --version`

3. **PostgreSQL Database** (Neon recommended for easy setup)
   - Option A: Create a free Neon database at https://neon.tech
   - Option B: Use local PostgreSQL installation

## 🚀 Quick Start

### Step 1: Install Dependencies

Open PowerShell in the project directory and run:

```powershell
npm install
```

This will install all required packages (~70+ dependencies).

### Step 2: Configure Environment Variables

1. Copy the example environment file:
   ```powershell
   Copy-Item .env.example .env
   ```

2. Edit the `.env` file with your actual values:
   ```env
   DATABASE_URL=postgresql://username:password@your-host.neon.tech/database
   OPENAI_API_KEY=sk-your-key-here
   PORT=5000
   NODE_ENV=development
   ```

**Getting a Database URL (Neon - Recommended)**:
1. Go to https://neon.tech and sign up
2. Create a new project
3. Copy the connection string from the dashboard
4. Paste it into your `.env` file as `DATABASE_URL`

**Getting an OpenAI API Key (Optional but recommended)**:
1. Go to https://platform.openai.com/api-keys
2. Create a new API key
3. Paste it into your `.env` file as `OPENAI_API_KEY`
4. Note: AI coaching features won't work without this

### Step 3: Initialize the Database

Push the database schema to your PostgreSQL instance:

```powershell
npm run db:push
```

This creates all necessary tables:
- identity_anchors
- habits
- habit_completions
- reminders
- relapse_recoveries
- ai_coaching_sessions
- shared_progress
- reflections
- achievements
- habit_templates

### Step 4: Run the Development Server

Start the application in development mode:

```powershell
npm run dev
```

The application will:
- Start the Express server on port 5000
- Launch Vite dev server with HMR (Hot Module Replacement)
- Open automatically at `http://localhost:5000`

## 🏗️ Project Structure

```
HabitMasterAI/
├── client/                    # Frontend React application
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   └── ui/           # Shadcn/ui components
│   │   ├── pages/            # Application pages/routes
│   │   ├── hooks/            # Custom React hooks
│   │   └── lib/              # Utilities and helpers
│   └── index.html            # Entry HTML file
│
├── server/                    # Backend Express application
│   ├── app.ts                # Express app configuration
│   ├── routes.ts             # API route definitions
│   ├── db.ts                 # Database connection
│   ├── storage.ts            # Data access layer
│   ├── openai.ts             # AI coaching integration
│   ├── index-dev.ts          # Development entry point
│   └── index-prod.ts         # Production entry point
│
├── shared/                    # Shared types and schemas
│   └── schema.ts             # Database schema & Zod validators
│
├── .env                       # Environment variables (create this)
├── .env.example              # Environment template
├── package.json              # Dependencies and scripts
├── drizzle.config.ts         # Database migration config
├── vite.config.ts            # Vite bundler config
├── tailwind.config.ts        # Tailwind CSS config
└── tsconfig.json             # TypeScript config
```

## 🎨 Key Features

### 1. Identity-Based Habits
- Define who you want to become with identity anchors
- Align habits with your desired identity

### 2. Tiny Habits Framework
- Start with ridiculously small actions
- Progressive difficulty scaling (Level 1 → 2 → 3)

### 3. Behavioral Science
- Cue → Routine → Reward loop
- Implementation intentions (If-Then planning)
- Habit stacking (chain habits together)
- Environment design (reduce friction)

### 4. AI Coaching (Requires OpenAI API Key)
- Personalized insights based on your data
- Behavioral recommendations
- Identity reinforcement

### 5. Comprehensive Tracking
- Streak tracking
- Completion history
- Financial habit calculations
- Achievement system
- Weekly reviews and reflections

## 📝 Available Scripts

```powershell
# Development
npm run dev          # Start dev server with HMR

# Production Build
npm run build        # Build both frontend and backend
npm run start        # Run production server

# Database
npm run db:push      # Push schema to database

# Type Checking
npm run check        # Run TypeScript type checking
```

## 🔧 Troubleshooting

### Database Connection Issues

**Error**: `DATABASE_URL must be set`
- **Solution**: Ensure `.env` file exists with valid `DATABASE_URL`

**Error**: Database connection failed
- **Solution**: 
  1. Check your database is running
  2. Verify connection string format
  3. For Neon: Ensure you've copied the full connection string including SSL parameters

### OpenAI API Issues

**Error**: AI coaching unavailable
- **Solution**: This is expected if `OPENAI_API_KEY` is not set. AI features are optional.

### Port Already in Use

**Error**: Port 5000 is already in use
- **Solution**: 
  1. Change `PORT` in `.env` to another port (e.g., 3000)
  2. Or stop the process using port 5000

### Module Not Found Errors

**Error**: Cannot find module 'X'
- **Solution**: Delete `node_modules` and reinstall:
  ```powershell
  Remove-Item -Recurse -Force node_modules
  npm install
  ```

### TypeScript Errors

**Error**: Type errors during development
- **Solution**: Run type check to see all errors:
  ```powershell
  npm run check
  ```

## 🌐 Production Deployment

To build and run in production:

1. Build the application:
   ```powershell
   npm run build
   ```

2. Set environment to production:
   ```powershell
   $env:NODE_ENV="production"
   ```

3. Start the server:
   ```powershell
   npm run start
   ```

The built files will be in:
- Frontend: `dist/public/`
- Backend: `dist/index.js`

## 🔐 Security Notes

1. **Never commit `.env` file** - It contains sensitive credentials
2. **Keep API keys secret** - Don't share your OpenAI API key
3. **Use environment variables** - All secrets should be in `.env`

## 📚 Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **UI Components**: Shadcn/ui, Radix UI
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL (Neon serverless)
- **ORM**: Drizzle ORM
- **AI**: OpenAI GPT-5
- **State Management**: TanStack Query (React Query)
- **Routing**: Wouter
- **Validation**: Zod

## 🆘 Need Help?

If you encounter issues not covered here:

1. Check the console for error messages
2. Verify all environment variables are set correctly
3. Ensure database schema is up to date (`npm run db:push`)
4. Clear browser cache and restart the dev server

---

**Happy Habit Building! 🚀**
