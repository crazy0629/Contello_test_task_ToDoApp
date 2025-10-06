# 🔒 Secure Todo List App

A Next.js todo list application with **fixed security vulnerabilities** and comprehensive testing.

> 📚 **New here?** Check out the [Documentation Index](DOCS_INDEX.md) or [Quick Start Guide](QUICKSTART.md)

## 📋 Table of Contents

- [Security Flaw Documentation](#security-flaw-documentation)
- [Features](#features)
- [Getting Started](#getting-started)
- [Running Tests](#running-tests)
- [Docker Setup (Bonus)](#docker-setup-bonus)
- [Project Structure](#project-structure)
- [API Routes](#api-routes)

## 🔐 Security Flaw Documentation

### The Mystery Security Flaw

**Critical Vulnerability:** Client-Side Authentication Bypass

The original application had a **critical security flaw** where authentication was performed entirely on the client-side with an insecure cookie mechanism.

#### The Problem

1. **Client-Side Credential Validation** - Credentials were hardcoded in the browser JavaScript
2. **Insecure Cookie** - Cookie lacked `httpOnly`, `secure`, and `sameSite` flags
3. **Trivial Bypass** - Anyone could access protected content by setting `document.cookie = "auth=true"`

#### The Fix

✅ **Server-side authentication** via API routes
✅ **Secure session tokens** using `crypto.randomBytes(32)`
✅ **httpOnly cookies** to prevent XSS
✅ **Enhanced middleware** validation with pattern matching

👉 **See [SECURITY.md](SECURITY.md) for complete security analysis and patch details**

## ✨ Features

- 🔐 **Secure Authentication** - Server-side validation with httpOnly cookies
- ✅ **Todo Management** - Add, complete, delete todos
- 🧪 **Comprehensive Testing** - Playwright E2E tests
- 🎨 **Clean UI** - Polished user interface
- 🐳 **Docker Support** - DynamoDB local setup (bonus)

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Login Credentials

```
Username: user
Password: password
```

## 🧪 Running Tests

### Install Playwright

```bash
npm install -D @playwright/test
npx playwright install chromium
```

### Run Tests

```bash
# Run all tests (headless)
npm test

# Run tests in headed mode (see browser)
npm run test:headed

# Run tests in UI mode (interactive)
npm run test:ui
```

### Test Coverage

✅ Login authentication (valid/invalid credentials)
✅ Protected route access control
✅ Todo creation and display
✅ Todo completion toggle
✅ Todo deletion
✅ Clear completed todos
✅ Logout functionality
✅ Todo count tracking

## 🐳 Docker Setup (Bonus)

Run the app with local DynamoDB:

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down
```

Services:
- **App:** http://localhost:3000
- **DynamoDB Local:** http://localhost:8000
- **DynamoDB Admin:** http://localhost:8001

### Using DynamoDB

The app includes API routes to store todos in DynamoDB:

```bash
# Create a todo (authenticated users only)
curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"text": "My todo item"}'
```

## 📁 Project Structure

```
.
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts      # Server-side login
│   │   │   └── logout/route.ts     # Logout endpoint
│   │   └── todos/
│   │       ├── route.ts            # CRUD for todos (DynamoDB)
│   │       └── [id]/route.ts       # Individual todo operations
│   ├── protected/
│   │   └── page.tsx                # Protected todo list page
│   ├── layout.tsx                  # Root layout
│   └── page.tsx                    # Login page
├── tests/
│   └── todo-app.spec.ts           # Playwright E2E tests
├── middleware.ts                   # Auth middleware
├── playwright.config.ts            # Playwright configuration
├── docker-compose.yml              # Docker services
├── SECURITY.md                     # Security documentation
└── README.md                       # This file
```

## 🔌 API Routes

### Authentication

#### POST `/api/auth/login`
Login with credentials

```json
{
  "username": "user",
  "password": "password"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful"
}
```

#### POST `/api/auth/logout`
Logout and clear session

**Response:**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

### Todos (DynamoDB)

#### GET `/api/todos`
Get all todos for authenticated user

#### POST `/api/todos`
Create a new todo

```json
{
  "text": "Buy groceries"
}
```

#### PUT `/api/todos/[id]`
Update todo (toggle completion)

```json
{
  "completed": true
}
```

#### DELETE `/api/todos/[id]`
Delete a todo

## 🛡️ Security Features

- ✅ Server-side authentication
- ✅ httpOnly cookies (XSS protection)
- ✅ Secure cookies in production (HTTPS only)
- ✅ SameSite cookie attribute (CSRF protection)
- ✅ Cryptographically secure session tokens
- ✅ Input validation
- ✅ Protected API routes

## 📝 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm test` - Run Playwright tests
- `npm run lint` - Run ESLint

## 🔧 Environment Variables

Create a `.env.local` file:

```bash
# DynamoDB Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=local
AWS_SECRET_ACCESS_KEY=local
DYNAMODB_ENDPOINT=http://localhost:8000

# Session Configuration (Production)
SESSION_SECRET=your-secret-key-here
NODE_ENV=production
```

## 📚 Tech Stack

- **Framework:** Next.js 14
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4
- **Testing:** Playwright
- **Database:** DynamoDB (optional)
- **Containerization:** Docker

## 🎯 Challenge Completion

- ✅ Identified and documented the security flaw
- ✅ Patched the vulnerability with server-side auth
- ✅ Added basic todo app to protected page
- ✅ Written comprehensive Playwright tests
- ✅ Created detailed documentation
- ✅ Polished UI with clean design
- ✅ Docker-compose setup with DynamoDB

## 📄 License

MIT

## 🤝 Contributing

This is a security challenge project. Feel free to explore and learn from the security implementations!
