# 🏗️ System Architecture

## 📐 Application Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         BROWSER                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Client-Side Components                  │   │
│  │                                                       │   │
│  │  ┌──────────────┐         ┌──────────────────────┐  │   │
│  │  │ Login Page   │         │  Protected Page      │  │   │
│  │  │  (page.tsx)  │────────▶│  (Todo App)          │  │   │
│  │  │              │         │  - Add todos         │  │   │
│  │  │ • Username   │         │  - Toggle complete   │  │   │
│  │  │ • Password   │         │  - Delete todos      │  │   │
│  │  │ • Submit     │         │  - Clear completed   │  │   │
│  │  └──────┬───────┘         └──────────────────────┘  │   │
│  │         │                                             │   │
│  └─────────┼─────────────────────────────────────────────┘   │
│            │                                                 │
└────────────┼─────────────────────────────────────────────────┘
             │
             │ HTTPS (fetch API)
             ▼
┌─────────────────────────────────────────────────────────────┐
│                    NEXT.JS SERVER                           │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                   Middleware                          │  │
│  │              (Auth Protection Layer)                  │  │
│  │                                                        │  │
│  │  • Check auth cookie exists                          │  │
│  │  • Validate 64-char hex token                        │  │
│  │  • Regex: /^[a-f0-9]{64}$/i                         │  │
│  │  • Redirect to login if invalid                      │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                  │
│                          ▼                                  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                  API Routes                           │  │
│  │                                                        │  │
│  │  ┌─────────────────────────────────────────────────┐ │  │
│  │  │  /api/auth/login                                 │ │  │
│  │  │  • Validate credentials (server-side)            │ │  │
│  │  │  • Generate crypto token                         │ │  │
│  │  │  • Set httpOnly + secure + sameSite cookie      │ │  │
│  │  └─────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │  ┌─────────────────────────────────────────────────┐ │  │
│  │  │  /api/auth/logout                                │ │  │
│  │  │  • Delete auth cookie                            │ │  │
│  │  └─────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │  ┌─────────────────────────────────────────────────┐ │  │
│  │  │  /api/todos (GET, POST)                          │ │  │
│  │  │  • List user todos                               │ │  │
│  │  │  • Create new todo                               │ │  │
│  │  └─────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │  ┌─────────────────────────────────────────────────┐ │  │
│  │  │  /api/todos/[id] (PUT, DELETE)                   │ │  │
│  │  │  • Update todo (toggle complete)                 │ │  │
│  │  │  • Delete todo                                   │ │  │
│  │  └─────────────────────────────────────────────────┘ │  │
│  └───────────────────────┬──────────────────────────────┘  │
│                          │                                  │
└──────────────────────────┼──────────────────────────────────┘
                           │
                           │ AWS SDK
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                   DYNAMODB (Optional)                       │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Table: todos                                         │  │
│  │                                                        │  │
│  │  Primary Key:                                         │  │
│  │  • userId (HASH)   - Session token                   │  │
│  │  • id (RANGE)      - Todo ID                         │  │
│  │                                                        │  │
│  │  Attributes:                                          │  │
│  │  • text          - Todo content                      │  │
│  │  • completed     - Boolean status                    │  │
│  │  • createdAt     - ISO timestamp                     │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  Admin UI: http://localhost:8001                           │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔐 Security Flow

### Secure Authentication Flow

```
┌─────────┐
│  User   │
└────┬────┘
     │
     │ 1. Enter credentials
     ▼
┌─────────────────────┐
│   Login Form        │
│   (Client)          │
└─────────┬───────────┘
          │
          │ 2. POST /api/auth/login
          │    { username, password }
          ▼
┌──────────────────────────────────────┐
│   Login API Route (Server)           │
│                                      │
│   ✓ Validate credentials             │
│   ✓ Generate token:                  │
│     crypto.randomBytes(32)           │
│     → 64 hex characters              │
│                                      │
└─────────┬────────────────────────────┘
          │
          │ 3. Set secure cookie
          │
          ▼
┌──────────────────────────────────────┐
│   Response Headers                   │
│                                      │
│   Set-Cookie: auth=<token>;          │
│     HttpOnly;                        │
│     Secure;                          │
│     SameSite=Lax;                   │
│     Max-Age=86400                    │
│                                      │
└─────────┬────────────────────────────┘
          │
          │ 4. Store cookie
          ▼
┌─────────────────────┐
│   Browser           │
│   Cookie Store      │
│                     │
│   🔒 auth=<64-hex>  │
│   (httpOnly)        │
└─────────┬───────────┘
          │
          │ 5. Navigate to /protected
          ▼
┌──────────────────────────────────────┐
│   Middleware                         │
│                                      │
│   ✓ Cookie exists?                   │
│   ✓ Length === 64?                   │
│   ✓ Matches /^[a-f0-9]{64}$/i?      │
│                                      │
│   ✅ Allow → Protected Page          │
│   ❌ Deny  → Redirect to /           │
└──────────────────────────────────────┘
```

---

## 🗄️ Data Flow

### Todo CRUD Operations

```
┌────────────────────────────────────────────────────────┐
│                    CREATE TODO                         │
└────────────────────────────────────────────────────────┘

User Input
   │
   │ "Buy groceries"
   ▼
┌──────────────────┐
│ Protected Page   │  Add todo form
└────────┬─────────┘
         │
         │ POST /api/todos
         │ { text: "Buy groceries" }
         ▼
┌──────────────────────────────┐
│ API: /api/todos              │
│                              │
│ 1. Validate auth cookie      │
│ 2. Extract userId from token │
│ 3. Create todo object:       │
│    {                         │
│      id: timestamp,          │
│      userId: token,          │
│      text: input,            │
│      completed: false        │
│    }                         │
└────────┬─────────────────────┘
         │
         │ DynamoDB PutCommand
         ▼
┌──────────────────┐
│    DynamoDB      │
│                  │
│ ✅ Todo saved    │
└────────┬─────────┘
         │
         │ Return todo
         ▼
┌──────────────────┐
│  Protected Page  │
│                  │
│ 📝 Display todo  │
└──────────────────┘

┌────────────────────────────────────────────────────────┐
│                    UPDATE TODO                         │
└────────────────────────────────────────────────────────┘

User Action: Toggle checkbox
   │
   ▼
┌──────────────────┐
│ Protected Page   │  Toggle complete
└────────┬─────────┘
         │
         │ PUT /api/todos/[id]
         │ { completed: true }
         ▼
┌──────────────────────────────┐
│ API: /api/todos/[id]         │
│                              │
│ 1. Validate auth             │
│ 2. Extract userId            │
│ 3. Update in DB              │
└────────┬─────────────────────┘
         │
         │ DynamoDB UpdateCommand
         ▼
┌──────────────────┐
│    DynamoDB      │
│                  │
│ ✅ Todo updated  │
└────────┬─────────┘
         │
         │ Return updated todo
         ▼
┌──────────────────┐
│  Protected Page  │
│                  │
│ ✔️ Show strikethrough│
└──────────────────┘

┌────────────────────────────────────────────────────────┐
│                    DELETE TODO                         │
└────────────────────────────────────────────────────────┘

User Action: Click delete
   │
   ▼
┌──────────────────┐
│ Protected Page   │  Delete button
└────────┬─────────┘
         │
         │ DELETE /api/todos/[id]
         ▼
┌──────────────────────────────┐
│ API: /api/todos/[id]         │
│                              │
│ 1. Validate auth             │
│ 2. Extract userId            │
│ 3. Delete from DB            │
└────────┬─────────────────────┘
         │
         │ DynamoDB DeleteCommand
         ▼
┌──────────────────┐
│    DynamoDB      │
│                  │
│ ✅ Todo deleted  │
└────────┬─────────┘
         │
         │ Return success
         ▼
┌──────────────────┐
│  Protected Page  │
│                  │
│ 🗑️ Remove from UI │
└──────────────────┘
```

---

## 🐳 Docker Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Docker Network                        │
│                   (todo-network)                        │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Container: todo-app (Next.js)                   │  │
│  │  Port: 3000                                      │  │
│  │                                                   │  │
│  │  Environment:                                     │  │
│  │  • DYNAMODB_ENDPOINT=http://dynamodb-local:8000  │  │
│  │  • AWS_REGION=us-east-1                          │  │
│  └───────────────────────┬──────────────────────────┘  │
│                          │                             │
│                          │ AWS SDK                     │
│                          ▼                             │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Container: dynamodb-local                       │  │
│  │  Port: 8000                                      │  │
│  │                                                   │  │
│  │  • Shared database                               │  │
│  │  • Persistent volume: ./docker/dynamodb          │  │
│  └──────────────────────┬───────────────────────────┘  │
│                         │                              │
│                         │ HTTP                         │
│                         ▼                              │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Container: dynamodb-admin                       │  │
│  │  Port: 8001                                      │  │
│  │                                                   │  │
│  │  • Web UI for database inspection               │  │
│  │  • Connect to dynamodb-local:8000               │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 📂 File Structure & Responsibilities

```
app/
├── api/                          # Server-side API routes
│   ├── auth/
│   │   ├── login/route.ts       # 🔐 Authenticate user
│   │   │                        # - Validate credentials
│   │   │                        # - Generate crypto token
│   │   │                        # - Set secure cookie
│   │   │
│   │   └── logout/route.ts      # 🚪 End session
│   │                            # - Clear auth cookie
│   │
│   └── todos/
│       ├── route.ts             # 📋 List & Create
│       │                        # GET:  Fetch user todos
│       │                        # POST: Create new todo
│       │
│       └── [id]/route.ts        # ✏️ Update & Delete
│                                # PUT:    Toggle complete
│                                # DELETE: Remove todo
│
├── protected/
│   └── page.tsx                 # 🔒 Todo Application UI
│                                # - Add todos
│                                # - Toggle completion
│                                # - Delete todos
│                                # - Logout button
│
├── globals.css                  # 🎨 Global styles
│                                # - CSS variables
│                                # - Animations
│                                # - Transitions
│
├── layout.tsx                   # 📐 Root layout
│                                # - Navigation
│                                # - Common structure
│
└── page.tsx                     # 🚀 Login page
                                 # - Login form
                                 # - POST to /api/auth/login

lib/
└── dynamodb.ts                  # 🗄️ Database utilities
                                 # - Table creation
                                 # - CRUD operations
                                 # - AWS SDK setup

tests/
└── todo-app.spec.ts            # 🧪 E2E tests
                                # - Auth tests
                                # - Todo CRUD tests
                                # - Security tests

middleware.ts                    # 🛡️ Auth guard
                                # - Validate session token
                                # - Pattern matching
                                # - Route protection
```

---

## 🔄 Request/Response Cycle

### Example: Adding a Todo

```
1. USER ACTION
   Click "Add" button

2. CLIENT (JavaScript)
   ┌─────────────────────────────┐
   │ fetch('/api/todos', {       │
   │   method: 'POST',           │
   │   headers: {                │
   │     'Content-Type': 'json'  │
   │   },                        │
   │   body: JSON.stringify({    │
   │     text: "Buy groceries"   │
   │   })                        │
   │ })                          │
   └─────────────────────────────┘

3. BROWSER
   Attaches auth cookie automatically
   (httpOnly cookie included in request)

4. MIDDLEWARE (middleware.ts)
   ┌─────────────────────────────┐
   │ if (path === '/api/todos')  │
   │   ✓ Check auth cookie       │
   │   ✓ Validate token format   │
   │   → Next()                  │
   └─────────────────────────────┘

5. API ROUTE (/api/todos/route.ts)
   ┌─────────────────────────────┐
   │ POST handler:               │
   │   • Extract userId          │
   │   • Validate input          │
   │   • Create todo object      │
   │   • Save to DynamoDB        │
   │   • Return new todo         │
   └─────────────────────────────┘

6. DATABASE (DynamoDB)
   ┌─────────────────────────────┐
   │ PutItem:                    │
   │   TableName: "todos"        │
   │   Item: {                   │
   │     userId: "abc123...",    │
   │     id: "1696530000000",    │
   │     text: "Buy groceries",  │
   │     completed: false        │
   │   }                         │
   └─────────────────────────────┘

7. RESPONSE
   ┌─────────────────────────────┐
   │ {                           │
   │   "todo": {                 │
   │     "id": "1696530000000",  │
   │     "text": "Buy groceries",│
   │     "completed": false      │
   │   }                         │
   │ }                           │
   └─────────────────────────────┘

8. CLIENT UPDATE
   Add todo to state
   Render in UI
```

---

## 🔒 Security Layers

```
┌─────────────────────────────────────────────────────┐
│              Security Defense Layers                │
└─────────────────────────────────────────────────────┘

Layer 1: HTTPS (Production)
         └─ Encrypt data in transit

Layer 2: Secure Cookies
         ├─ httpOnly → No JS access
         ├─ secure   → HTTPS only
         └─ sameSite → CSRF protection

Layer 3: Middleware
         ├─ Token validation
         ├─ Pattern matching
         └─ Route protection

Layer 4: API Validation
         ├─ Auth check
         ├─ Input validation
         └─ User isolation

Layer 5: Database
         └─ User-scoped data (userId)
```

---

## 📊 Component Interaction Map

```
┌─────────┐     ┌──────────┐     ┌──────────┐
│  Login  │────▶│ Auth API │────▶│  Cookie  │
│  Form   │     │  Route   │     │  Store   │
└─────────┘     └──────────┘     └─────┬────┘
                                        │
                                        ▼
┌─────────┐     ┌──────────┐     ┌──────────┐
│Protected│────▶│Middleware│◀────│  Cookie  │
│  Page   │     │          │     │  Store   │
└────┬────┘     └──────────┘     └──────────┘
     │
     │
     ▼
┌─────────┐     ┌──────────┐     ┌──────────┐
│  Todo   │────▶│ Todo API │────▶│ DynamoDB │
│   UI    │     │  Routes  │     │          │
└─────────┘     └──────────┘     └──────────┘
```

---

## 🎯 Summary

The application uses a **layered security architecture** with:

1. **Client Layer** - Login form and todo UI
2. **Middleware Layer** - Route protection and token validation
3. **API Layer** - Server-side logic and validation
4. **Database Layer** - Persistent storage with user isolation

All layers work together to provide a **secure, scalable, and maintainable** todo application.
