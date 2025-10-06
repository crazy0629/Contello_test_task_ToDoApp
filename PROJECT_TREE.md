# 🌳 Project Structure

Complete file tree with descriptions for the Secure Todo List App.

## 📂 Root Directory

```
normal-todo-list-app/
│
├── 📂 app/                          # Next.js application directory
│   ├── 📂 api/                      # API routes (server-side)
│   │   ├── 📂 auth/                 # Authentication endpoints
│   │   │   ├── 📂 login/
│   │   │   │   └── route.ts         # 🔐 Login API - Server-side auth
│   │   │   └── 📂 logout/
│   │   │       └── route.ts         # 🚪 Logout API - Session cleanup
│   │   └── 📂 todos/                # Todo CRUD endpoints
│   │       ├── route.ts             # 📋 GET/POST todos
│   │       └── 📂 [id]/
│   │           └── route.ts         # ✏️ PUT/DELETE specific todo
│   │
│   ├── 📂 protected/                # Protected pages
│   │   └── page.tsx                 # 🔒 Todo App UI (auth required)
│   │
│   ├── globals.css                  # 🎨 Global styles & animations
│   ├── layout.tsx                   # 📐 Root layout component
│   └── page.tsx                     # 🚀 Login page (home)
│
├── 📂 lib/                          # Shared utilities
│   └── dynamodb.ts                  # 🗄️ DynamoDB client & CRUD ops
│
├── 📂 tests/                        # Test suites
│   └── todo-app.spec.ts            # 🧪 Playwright E2E tests
│
├── 📂 scripts/                      # Utility scripts
│   └── init-dynamodb.sh            # 🔧 Initialize DynamoDB table
│
├── 📂 docker/                       # Docker volumes (created at runtime)
│   └── dynamodb/                    # DynamoDB data persistence
│
├── 📄 middleware.ts                 # 🛡️ Auth middleware (route guard)
├── 📄 playwright.config.ts          # 🎭 Playwright test config
├── 📄 next.config.js                # ⚙️ Next.js configuration
├── 📄 tsconfig.json                 # 📘 TypeScript config
├── 📄 tailwind.config.ts            # 🎨 Tailwind CSS config
├── 📄 package.json                  # 📦 Dependencies & scripts
├── 📄 package-lock.json             # 🔒 Locked dependency versions
│
├── 📄 docker-compose.yml            # 🐳 Docker services definition
├── 📄 Dockerfile                    # 🐳 App container image
├── 📄 .dockerignore                 # 🚫 Docker build exclusions
├── 📄 .env.example                  # ⚙️ Environment variables template
├── 📄 .gitignore                    # 🚫 Git exclusions
│
└── 📚 Documentation/
    ├── README.md                    # 📖 Main project documentation
    ├── QUICKSTART.md                # 🚀 Quick setup guide
    ├── SECURITY.md                  # 🔐 Security analysis
    ├── BEFORE_AFTER.md              # 🔄 Visual comparison
    ├── ARCHITECTURE.md              # 🏛️ System architecture
    ├── CHALLENGE_COMPLETION.md      # ✅ Challenge report
    ├── SUMMARY.md                   # 📝 Project summary
    ├── DOCS_INDEX.md                # 📑 Documentation index
    └── PROJECT_TREE.md              # 🌳 This file
```

---

## 📁 Directory Breakdown

### `/app` - Application Code

The Next.js App Router directory containing all application logic.

#### `/app/api` - API Routes (Server-Side)

| Path | Method | Purpose |
|------|--------|---------|
| `/api/auth/login` | POST | Authenticate user, set secure cookie |
| `/api/auth/logout` | POST | Clear session cookie |
| `/api/todos` | GET | Fetch user's todos from DynamoDB |
| `/api/todos` | POST | Create new todo |
| `/api/todos/[id]` | PUT | Update todo (toggle completion) |
| `/api/todos/[id]` | DELETE | Delete todo |

#### `/app/protected` - Protected Pages

Pages that require authentication to access.

#### Root `/app` Files

- `page.tsx` - Login form with server-side auth
- `layout.tsx` - Root layout with navigation
- `globals.css` - Global styles, animations, themes

### `/lib` - Utility Libraries

Shared code and utilities.

- `dynamodb.ts` - DynamoDB client setup and CRUD operations

### `/tests` - Test Suites

End-to-end tests using Playwright.

- `todo-app.spec.ts` - 9 comprehensive test cases

### `/scripts` - Utility Scripts

Helper scripts for setup and maintenance.

- `init-dynamodb.sh` - Create DynamoDB table

---

## 🔐 Security Files

### Authentication Flow

```
app/page.tsx                    # Client: Login form
        ↓
app/api/auth/login/route.ts    # Server: Validate & create session
        ↓
middleware.ts                   # Guard: Protect routes
        ↓
app/protected/page.tsx         # Protected: Todo app
```

### Cookie Security

All cookies are set in `app/api/auth/login/route.ts` with:
- `httpOnly: true` - No JavaScript access
- `secure: true` - HTTPS only (production)
- `sameSite: 'lax'` - CSRF protection

### Token Validation

Middleware (`middleware.ts`) validates:
1. Token exists
2. Token length === 64 characters
3. Token matches pattern: `/^[a-f0-9]{64}$/i`

---

## 🗄️ Database Files

### DynamoDB Integration

```
lib/dynamodb.ts                # Client & utilities
        ↓
app/api/todos/route.ts         # List & create
app/api/todos/[id]/route.ts    # Update & delete
```

### Table Schema

**Table:** `todos`

| Field | Type | Key | Description |
|-------|------|-----|-------------|
| userId | String | HASH | Session token (partition key) |
| id | String | RANGE | Todo ID (sort key) |
| text | String | - | Todo content |
| completed | Boolean | - | Completion status |
| createdAt | String | - | ISO timestamp |

---

## 🐳 Docker Files

### Services Configuration

**docker-compose.yml** defines:

1. **todo-app** (port 3000)
   - Next.js application
   - Connects to DynamoDB

2. **dynamodb-local** (port 8000)
   - Local DynamoDB instance
   - Persistent storage

3. **dynamodb-admin** (port 8001)
   - Web UI for database management

### Container Setup

**Dockerfile**:
- Base: `node:18-alpine`
- Installs dependencies
- Runs dev server

**.dockerignore**:
- Excludes node_modules, .next, etc.

---

## 🧪 Testing Files

### Playwright Configuration

**playwright.config.ts**:
- Browser: Chromium
- Base URL: http://localhost:3000
- Auto-start dev server
- HTML reporter

### Test Suite

**tests/todo-app.spec.ts**:

1. Authentication tests (3)
   - Valid login
   - Invalid login
   - Route protection

2. Todo CRUD tests (6)
   - Add todo
   - Toggle completion
   - Delete todo
   - Clear completed
   - Multiple todos
   - Logout

---

## 📚 Documentation Files

### User Documentation

| File | Audience | Purpose |
|------|----------|---------|
| README.md | All users | Main documentation |
| QUICKSTART.md | New users | Quick setup |
| DOCS_INDEX.md | All users | Navigation guide |

### Technical Documentation

| File | Audience | Purpose |
|------|----------|---------|
| ARCHITECTURE.md | Developers | System design |
| SECURITY.md | Security team | Vulnerability analysis |
| BEFORE_AFTER.md | All | Visual comparison |

### Project Documentation

| File | Audience | Purpose |
|------|----------|---------|
| CHALLENGE_COMPLETION.md | Reviewers | Requirements checklist |
| SUMMARY.md | Managers | High-level overview |
| PROJECT_TREE.md | All | File structure (this file) |

---

## ⚙️ Configuration Files

### TypeScript

- `tsconfig.json` - Compiler options, paths
- `next-env.d.ts` - Next.js type definitions

### Styling

- `tailwind.config.ts` - Tailwind CSS setup
- `app/globals.css` - Global styles

### Build & Runtime

- `next.config.js` - Next.js config
- `package.json` - Dependencies, scripts

### Environment

- `.env.example` - Environment template
- `.gitignore` - Git exclusions
- `.dockerignore` - Docker exclusions

---

## 📊 File Statistics

### By Type

| Type | Count | Purpose |
|------|-------|---------|
| TypeScript | 9 | Application logic |
| Markdown | 9 | Documentation |
| Config | 8 | Configuration |
| Docker | 3 | Containerization |
| Shell | 1 | Scripts |

### By Purpose

| Purpose | Files |
|---------|-------|
| Authentication | 3 files |
| Todo CRUD | 3 files |
| Database | 1 file |
| Testing | 2 files |
| Documentation | 9 files |
| Configuration | 8 files |
| UI Components | 3 files |

---

## 🔍 Finding Files

### By Feature

**Authentication:**
- `app/page.tsx` - Login UI
- `app/api/auth/login/route.ts` - Login logic
- `middleware.ts` - Route protection

**Todo Management:**
- `app/protected/page.tsx` - Todo UI
- `app/api/todos/route.ts` - List/create
- `app/api/todos/[id]/route.ts` - Update/delete
- `lib/dynamodb.ts` - Database ops

**Testing:**
- `tests/todo-app.spec.ts` - E2E tests
- `playwright.config.ts` - Test config

**Docker:**
- `docker-compose.yml` - Services
- `Dockerfile` - App container
- `scripts/init-dynamodb.sh` - DB setup

---

## 🚀 Quick Navigation

### Starting Points

```bash
# New to the project?
cat QUICKSTART.md

# Want to understand the code?
cat ARCHITECTURE.md

# Security review?
cat SECURITY.md

# Need API docs?
cat README.md
```

### Development Files

```bash
# Run the app
npm run dev          # Uses package.json

# Run tests
npm test             # Uses playwright.config.ts

# Start Docker
docker-compose up    # Uses docker-compose.yml
```

---

## 📝 File Modification Guide

### When to modify each file:

**app/page.tsx**
- Change login UI
- Update form validation

**app/api/auth/login/route.ts**
- Change auth logic
- Update password validation
- Modify token generation

**middleware.ts**
- Change route protection
- Update token validation

**app/protected/page.tsx**
- Modify todo UI
- Add features to todo app

**lib/dynamodb.ts**
- Change database schema
- Add new queries

**.env.example**
- Add new env variables

**docker-compose.yml**
- Add new services
- Change ports

---

## 🎯 File Dependencies

```
package.json
    ↓ (defines dependencies)
    ├── next (framework)
    ├── @aws-sdk/* (DynamoDB)
    ├── @playwright/test (testing)
    └── typescript (language)

middleware.ts
    ↓ (protects routes)
app/protected/*

app/api/auth/login/route.ts
    ↓ (sets cookie)
middleware.ts

lib/dynamodb.ts
    ↓ (used by)
app/api/todos/*

playwright.config.ts
    ↓ (configures)
tests/*.spec.ts
```

---

This file structure provides a **secure, scalable, and well-documented** todo application with authentication, database persistence, and comprehensive testing.

🎉 **Happy coding!**
