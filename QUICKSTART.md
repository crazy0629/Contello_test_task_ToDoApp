# 🚀 Quick Start Guide

Get the secure todo app running in under 5 minutes!

## 📋 Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- (Optional) Docker for DynamoDB integration

## ⚡ Option 1: Local Development (Fastest)

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

### 3. Open Browser
Navigate to [http://localhost:3000](http://localhost:3000)

### 4. Login
```
Username: user
Password: password
```

✅ **You're ready!** Start creating todos on the protected page.

---

## 🐳 Option 2: Docker with DynamoDB (Full Stack)

### 1. Start Docker Services
```bash
docker-compose up -d
```

This starts:
- **App:** http://localhost:3000
- **DynamoDB Local:** http://localhost:8000
- **DynamoDB Admin UI:** http://localhost:8001

### 2. Initialize Database (First Time Only)
```bash
# Make script executable (Mac/Linux)
chmod +x scripts/init-dynamodb.sh

# Run initialization
./scripts/init-dynamodb.sh

# Windows: Use Git Bash or WSL to run the script
```

### 3. Use the App
Navigate to [http://localhost:3000](http://localhost:3000)

Login with:
```
Username: user
Password: password
```

### 4. View Database
Open [http://localhost:8001](http://localhost:8001) to see your todos in DynamoDB Admin

### 5. Stop Services
```bash
docker-compose down
```

---

## 🧪 Running Tests

### Install Playwright Browsers
```bash
npm install
npx playwright install chromium
```

### Run Tests
```bash
# Headless mode (CI/CD)
npm test

# Headed mode (see browser)
npm run test:headed

# Interactive UI mode
npm run test:ui
```

---

## 📁 Project Structure Overview

```
📦 normal-todo-list-app
├── 📂 app/
│   ├── 📂 api/
│   │   ├── 📂 auth/          # Login/Logout endpoints
│   │   └── 📂 todos/         # Todo CRUD with DynamoDB
│   ├── 📂 protected/         # 🔒 Protected todo page
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Login page
├── 📂 lib/
│   └── dynamodb.ts           # DynamoDB utilities
├── 📂 tests/
│   └── todo-app.spec.ts      # E2E tests
├── 📂 scripts/
│   └── init-dynamodb.sh      # DB initialization
├── middleware.ts             # 🔐 Auth protection
└── docker-compose.yml        # 🐳 Docker setup
```

---

## 🔐 Security Features

✅ **Server-side authentication** - No client-side credential validation
✅ **Secure sessions** - Cryptographic tokens (64-char hex)
✅ **httpOnly cookies** - XSS protection
✅ **Secure cookies** - HTTPS only (production)
✅ **CSRF protection** - sameSite cookie attribute

---

## 🎯 Common Tasks

### View Security Documentation
```bash
cat SECURITY.md        # Security analysis
cat BEFORE_AFTER.md    # Visual comparison
```

### Build for Production
```bash
npm run build
npm start
```

### Check Package Versions
```bash
npm list --depth=0
```

### Environment Variables
Create `.env.local` from template:
```bash
cp .env.example .env.local
```

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Check what's using port 3000
npx kill-port 3000

# Or change port
PORT=3001 npm run dev
```

### Playwright Browser Installation
```bash
# Install all browsers
npx playwright install

# Install specific browser
npx playwright install chromium
```

### Docker Issues
```bash
# Clean rebuild
docker-compose down -v
docker-compose build --no-cache
docker-compose up
```

### DynamoDB Connection
```bash
# Test DynamoDB connection
curl http://localhost:8000

# View tables in admin
open http://localhost:8001
```

---

## 📚 Learn More

- [README.md](README.md) - Full documentation
- [SECURITY.md](SECURITY.md) - Security deep-dive
- [CHALLENGE_COMPLETION.md](CHALLENGE_COMPLETION.md) - Challenge details
- [BEFORE_AFTER.md](BEFORE_AFTER.md) - Visual comparison

---

## 🎉 You're All Set!

The app is running with:
- ✅ Secure authentication
- ✅ Full todo CRUD functionality
- ✅ Comprehensive testing
- ✅ (Optional) DynamoDB persistence

Start building your todo list! 🚀
