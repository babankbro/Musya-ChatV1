# File Layout — Deep Annotated Directory Tree

Complete inventory of every folder and file in the Chat-AIO project with per-file descriptions, exports, and dependencies.

---

## Root Directory

```
Chat-/
├── 📄 package.json              ← Dependencies & scripts (next dev/build/start)
├── 📄 package-lock.json         ← Locked dependency versions
├── 📄 tsconfig.json             ← TypeScript config (paths: @/* → ./*) 
├── 📄 next.config.ts            ← Next.js config (standalone output, serverExternalPackages)
├── 📄 postcss.config.mjs        ← PostCSS config for TailwindCSS
├── 📄 eslint.config.mjs         ← ESLint configuration
├── 📄 Dockerfile                ← Multi-stage Docker build (deps → builder → runner)
├── 📄 docker-compose.yml        ← Services: app, postgres, minio
├── 📄 README.md                 ← Project overview & getting started
├── 📄 SUMMARY.md                ← Login system summary (legacy doc)
├── 📄 LOGIN_SETUP.md            ← Login setup guide
├── 📄 ROLE_SYSTEM.md            ← Role system documentation
├── 📄 CHAT_HISTORY_DATABASE.md  ← Chat history DB documentation
├── 📄 example-disease-report.md ← Sample disease report template
│
├── 📁 app/                      ← Next.js App Router (main application)
├── 📁 database/                 ← SQL schema & migration files
├── 📁 lib/                      ← Shared library modules
├── 📁 types/                    ← TypeScript type declarations
├── 📁 scripts/                  ← Utility scripts
├── 📁 public/                   ← Static assets (images, fonts)
└── 📁 docs/                     ← Architecture documentation (this folder)
```

---

## `app/` — Application Root

```
app/
├── 📄 page.tsx                  ← Main entry point (renders HomeClient)
├── 📄 HomeClient.tsx            ← Client layout: Sidebar + ChatInterface
├── 📄 layout.tsx                ← Root layout: metadata, fonts, CDN scripts
├── 📄 globals.css               ← Global styles: Tailwind, markdown, tables, charts
│
├── 📁 api/                      ← All API routes (server-side)
├── 📁 components/               ← Shared React components
├── 📁 admin/                    ← Admin panel pages
├── 📁 hooks/                    ← Custom React hooks
├── 📁 utils/                    ← Utility modules
└── 📁 history_chat/             ← Chat history page
```

### File Details

| File | Lines | Exports | Dependencies | Purpose |
|---|---|---|---|---|
| `page.tsx` | 7 | `default` page | `HomeClient` | Entry point, `force-dynamic` rendering |
| `HomeClient.tsx` | 39 | `HomeClient` component | `Sidebar`, `ChatInterface`, `MobileHeader`, `Suspense` | Main layout with sidebar toggle, responsive design |
| `layout.tsx` | 50 | `default` layout, `metadata` | `globals.css`, Chart.js CDN, Prism.js CDN | HTML skeleton, fonts (Roboto), external scripts |
| `globals.css` | 135 | — | `tailwindcss`, `leaflet/dist/leaflet.css` | Markdown styles, scrollbar hiding, animations, table/chart styles |

---

## `app/api/` — API Routes

```
app/api/
├── 📁 auth/
│   ├── 📁 login/
│   │   └── 📄 route.ts          ← POST: email/password login
│   ├── 📁 register/
│   │   └── 📄 route.ts          ← POST: new user registration
│   └── 📁 logout/
│       └── 📄 route.ts          ← POST: logout (server-side cleanup)
│
├── 📁 user/
│   └── 📁 profile/
│       └── 📄 route.ts          ← GET/PUT: user profile with activation status
│
├── 📁 chat/
│   └── 📁 sessions/
│       └── 📄 route.ts          ← GET/POST/DELETE: chat session CRUD + messages
│
├── 📁 files/
│   ├── 📄 route.ts              ← GET/POST/DELETE: file ops + AI APA extraction
│   ├── 📁 apa/
│   │   └── 📄 route.ts          ← GET/POST: APA metadata query + regeneration
│   ├── 📁 download/
│   │   └── 📄 route.ts          ← GET: file download from MinIO (attachment)
│   └── 📁 view/
│       └── 📄 route.ts          ← GET: file view from MinIO (inline)
│
├── 📁 folders/
│   └── 📄 route.ts              ← POST/DELETE: MinIO folder management
│
├── 📁 admin/
│   ├── 📁 users/
│   │   └── 📄 route.ts          ← GET/POST: user management (admin only)
│   ├── 📁 accident/
│   │   └── 📄 route.ts          ← POST: AI→SQL accident data queries
│   ├── 📁 diabetes/
│   │   └── 📄 route.ts          ← POST: AI→SQL diabetes data queries
│   ├── 📁 mental/
│   │   └── 📄 route.ts          ← GET/POST: AI→SQL mental health queries
│   ├── 📁 chatweather/
│   │   └── 📄 route.ts          ← POST: Open-Meteo weather + AI summary
│   ├── 📁 thaijo/
│   │   └── 📄 route.ts          ← POST: ThaiJO academic search proxy
│   ├── 📁 csv-import/
│   │   └── 📄 route.ts          ← POST: CSV/Excel import to PostgreSQL
│   └── 📁 db-table/
│       └── 📄 route.ts          ← GET/POST/PUT/DELETE: generic DB table CRUD
│
├── 📁 weather/
│   └── 📄 route.ts              ← GET: weather forecast (hardcoded Thai provinces)
│
├── 📁 planning/
│   └── 📁 history/
│       └── 📄 route.ts          ← POST: save planning history record
│
└── 📁 test-apa/
    └── 📄 route.ts              ← GET: test APA extraction endpoint
```

### API Route File Details

| File | Lines | Methods | Auth | Key Deps | Purpose |
|---|---|---|---|---|---|
| `auth/login/route.ts` | 85 | POST | None | `pg` | Validate credentials, return Base64 token |
| `auth/register/route.ts` | 74 | POST | None | `pg` | Create user, return token |
| `auth/logout/route.ts` | ~20 | POST | None | — | Clear server-side state |
| `user/profile/route.ts` | 95 | GET, PUT | `withAuth` | `pg` | Profile read/update with activation status |
| `chat/sessions/route.ts` | 166 | GET, POST, DELETE | `withAuth` | `pg` | Full session CRUD with search/filter |
| `files/route.ts` | 460 | GET, POST, DELETE | None | `pg`, `minio`, `pdf-parse`, `mammoth`, `@google/generative-ai` | File upload, list, delete + APA extraction |
| `files/apa/route.ts` | 472 | GET, POST | None | `pg`, `minio`, `@google/generative-ai` | APA metadata query/regeneration |
| `files/download/route.ts` | 53 | GET | None | `minio`, `mime-types` | File download (Content-Disposition: attachment) |
| `files/view/route.ts` | 54 | GET | None | `minio`, `mime-types` | File view (Content-Disposition: inline) |
| `folders/route.ts` | 71 | POST, DELETE | None | `minio` | Create/delete MinIO folders |
| `admin/users/route.ts` | 158 | GET, POST | `withAuth` + admin | `pg` | User listing with pagination + create |
| `admin/accident/route.ts` | 196 | POST | `withAuth` + admin | `pg`, `@google/generative-ai` | AI generates SQL for accident data |
| `admin/diabetes/route.ts` | 177 | POST | `withAuth` + admin | `pg`, `@google/generative-ai` | AI generates SQL for diabetes data |
| `admin/mental/route.ts` | 233 | GET, POST | Mixed | `pg`, `@google/generative-ai` | AI generates SQL for mental health data |
| `admin/chatweather/route.ts` | 161 | POST | `withAuth` + admin | `pg`, `@google/generative-ai` | Fetch Open-Meteo + AI summary |
| `admin/thaijo/route.ts` | 73 | POST | None | — | Proxy to ThaiJO API |
| `admin/csv-import/route.ts` | 413 | POST | `withAuth` + admin | `pg`, `csv-parse` | CSV/Excel → PostgreSQL table |
| `admin/db-table/route.ts` | 302 | GET, POST, PUT, DELETE | `withAuth` + admin | `pg` | Generic DB table CRUD |
| `weather/route.ts` | 261 | GET | None | — | Thai province weather from Open-Meteo |
| `planning/history/route.ts` | 71 | POST | None | `pg` | Save planning history |

---

## `app/components/` — React Components

```
app/components/
├── 📄 Sidebar.tsx               ← Navigation sidebar (293 lines)
├── 📄 MobileHeader.tsx          ← Mobile hamburger header (28 lines)
│
├── 📁 auth/
│   └── 📄 LoginPopup.tsx        ← Login/Register modal (211 lines)
│
├── 📁 chat/
│   ├── 📄 ChatInterface.tsx     ← Main chat orchestrator (2172 lines)
│   ├── 📁 chatMessage/
│   │   ├── 📄 MessageList.tsx    ← Message display list (290 lines)
│   │   ├── 📄 MessageContent.tsx ← Text rendering router (72 lines)
│   │   ├── 📄 ChartRenderer.tsx  ← Chart.js renderer (440 lines)
│   │   ├── 📄 TableRenderer.tsx  ← JSON→HTML table (174 lines)
│   │   ├── 📄 MapRenderer.tsx    ← Leaflet map renderer (245 lines)
│   │   ├── 📄 CodeBlock.tsx      ← Prism.js code block (33 lines)
│   │   └── 📄 ProjectPlan.tsx    ← Plan panel + DOCX export (1309 lines)
│   ├── 📁 inputArea/
│   │   └── 📄 ChatInputArea.tsx  ← Input box + tool menu (802 lines)
│   │
│   ├── 📄 prompta.js            ← PROMPT_A: Article original
│   ├── 📄 promptb.js            ← PROMPT_B: Disease surveillance
│   ├── 📄 promptc.js            ← PROMPT_C: Disease situation
│   ├── 📄 promptchat.js         ← PROMPT_CHAT: General conversation
│   ├── 📄 promptplan.js         ← PROMPT_PLAN: Project plan
│   ├── 📄 promptsearch.js       ← PROMPT_SEARCH: Information search
│   ├── 📄 promptsummary.js      ← PROMPT_SUMMARY: Summarization
│   ├── 📄 promptconsult.js      ← PROMPT_CONSULT: Expert consultation
│   ├── 📄 promptcompare.js      ← PROMPT_COMPARE: Data comparison
│   ├── 📄 promptchart_doc.js    ← PROMPT_CHART_DOC: Chart from docs
│   ├── 📄 promptdeepresearch.js ← PROMPT_DEEPRESEARCH: Deep research
│   └── 📄 promptstepRead.js     ← PROMPT_STEP_READ: Step reading
│
└── 📁 ui/
    ├── 📄 Markdown.tsx          ← Markdown renderer with sanitization (158 lines)
    └── 📄 Typewriter.tsx        ← Typewriter animation effect (64 lines)
```

### Component File Details

| File | Lines | Export | Props Interface | Key Deps | Purpose |
|---|---|---|---|---|---|
| `Sidebar.tsx` | 293 | `Sidebar` | `SidebarProps: {isExpanded, toggleSidebar, onSelectSession, onNewChat}` | `useChatHistory`, `LoginPopup`, `roleUtils` | Navigation, chat history, user info, admin link |
| `MobileHeader.tsx` | 28 | `MobileHeader` | `MobileHeaderProps: {toggleSidebar}` | `react-icons/io5` | Mobile hamburger menu button |
| `LoginPopup.tsx` | 211 | `LoginPopup` | `LoginPopupProps: {isOpen, onClose, onLoginSuccess}` | `auth.ts` | Modal login/register form with toggle |
| `ChatInterface.tsx` | 2172 | `ChatInterface` | `ChatInterfaceProps: {onSelectSession}` | Everything (Gemini API, hooks, prompts, storage) | **God component**: AI routing, SSE, post-processing, session mgmt |
| `MessageList.tsx` | 290 | `MessageList`, `Message` | `MessageListProps: {messages, isLoading, loadingStatus, onRegenerate, onCopy, onEdit, onTypingComplete, onViewPlan}` | `ChartRenderer`, `TableRenderer`, `CodeBlock`, `MessageContent` | Renders all chat messages with hover actions |
| `MessageContent.tsx` | 72 | `MessageContent` | `MessageContentProps: {content, isUser, isNewMessage, onCharacterTyped, onComplete, charts, tables, maps, codeBlocks}` | `Markdown`, `Typewriter` | Routes to Typewriter (new) or Markdown (old) |
| `ChartRenderer.tsx` | 440 | `ChartRenderer` | `ChartRendererProps: {chartData}` | Chart.js (global window) | Normalizes diverse AI JSON → Chart.js canvas |
| `TableRenderer.tsx` | 174 | `TableRenderer` | `TableRendererProps: {tableData, size, className}` | — | Renders JSON table data (auto-detect headers/rows from objects) |
| `MapRenderer.tsx` | 245 | `MapRenderer` | `MapRendererProps: {mapData}` | `react-leaflet` (dynamic) | Leaflet map with accident point markers |
| `CodeBlock.tsx` | 33 | `CodeBlock` | `CodeBlockProps: {code, language}` | Prism.js (global window) | Syntax-highlighted code display |
| `ProjectPlan.tsx` | 1309 | `ProjectPlan` | `ProjectPlanProps: {content, isLoading, status, onClose}` | `docx`, `file-saver`, `html2canvas`, `markdown-to-jsx` | Plan panel with Thai Government DOCX export |
| `ChatInputArea.tsx` | 802 | `ChatInputArea` | `ChatInputAreaProps: {onSend, isLoading, onSendWithFiles, onStop}` | `react-icons/io5` | Input box, file attach, tool menu, voice recording |
| `Markdown.tsx` | 158 | `Markdown` (memo) | `MarkdownProps: {children, className, charts, tables, maps, codeBlocks}` | `markdown-to-jsx`, renderers | Sanitizes AI output, renders markdown with embedded charts/tables/maps |
| `Typewriter.tsx` | 64 | `Typewriter` (memo) | `TypewriterProps: {text, speed, onComplete, className, renderContent}` | — | Character-by-character animation for AI responses |

---

## `app/admin/` — Admin Panel Pages

```
app/admin/
├── 📄 page.tsx                  ← Admin dashboard (100 lines)
├── 📁 approve/
│   └── 📄 page.tsx              ← User approval management (406 lines)
├── 📁 chatweather/
│   └── 📄 page.tsx              ← Weather chat interface
├── 📁 csv-import/
│   └── 📄 page.tsx              ← CSV/Excel import tool
├── 📁 db-table/
│   └── 📄 page.tsx              ← Database table viewer/editor
├── 📁 diabetes-chat/
│   └── 📄 page.tsx              ← Diabetes data chat (185 lines)
├── 📁 mental/
│   └── 📄 page.tsx              ← Mental health data chat (184 lines)
├── 📁 references/
│   └── 📄 page.tsx              ← APA reference browser (276 lines)
├── 📁 thaijo/
│   ├── 📄 page.tsx              ← ThaiJO search interface
│   └── 📄 testdata.js           ← Test data for ThaiJO
├── 📁 upload/
│   └── 📄 page.tsx              ← File upload page
├── 📁 view-pdf/
│   └── 📄 page.tsx              ← PDF viewer page
└── 📁 components/
    ├── 📄 FileManager.tsx       ← File browser component (1101 lines)
    └── 📄 FileUploader.tsx      ← Drag & drop file upload (362 lines)
```

### Admin Page Details

| File | Lines | Export | Key Features |
|---|---|---|---|
| `admin/page.tsx` | 100 | `AdminPage` | Dashboard with nav cards, APA reference count |
| `approve/page.tsx` | 406 | `ApprovePage` | User table with approve/disable toggles, search, pagination |
| `diabetes-chat/page.tsx` | 185 | `DiabetesChatPage` | Chat interface → `/api/admin/diabetes` with chart rendering |
| `mental/page.tsx` | 184 | `MentalHealthChatPage` | Chat interface → `/api/admin/mental` with chart rendering |
| `references/page.tsx` | 276 | `ReferencesPage` | Browse all APA references, search, expand details |
| `components/FileManager.tsx` | 1101 | `FileManager` | Full file browser: list, navigate, rename, delete, bulk APA, view |
| `components/FileUploader.tsx` | 362 | `FileUploader` | Drag & drop upload with progress, external API forwarding |

---

## `app/hooks/` — Custom Hooks

```
app/hooks/
└── 📄 useChatHistory.ts        ← Chat history management hook (167 lines)
```

| Export | Signature | Purpose |
|---|---|---|
| `useChatHistory` | `() → {sessions, isLoading, currentSessionId, createNewSession, addMessageToSession, loadSession, deleteSession, deleteSessions, renameSession, search, filterByDate, resetFilter, loadSessions, resetCurrentSession}` | Wraps `chatStorage.ts` with React state management |

---

## `app/utils/` — Utility Modules

```
app/utils/
├── 📄 auth.ts                  ← Client-side auth helpers (90 lines)
├── 📄 middleware.ts             ← Server-side auth middleware (63 lines)
├── 📄 roleUtils.ts             ← Role-based access control (87 lines)
└── 📄 chatStorage.ts           ← Chat persistence abstraction (508 lines)
```

| File | Lines | Key Exports | Purpose |
|---|---|---|---|
| `auth.ts` | 90 | `isUserLoggedIn`, `getCurrentUser`, `getAuthToken`, `requireAuth`, `fetchWithAuth` | Client-side auth using localStorage |
| `middleware.ts` | 63 | `withAuth(handler)` | Server-side middleware: decode Base64 token → userId |
| `roleUtils.ts` | 87 | `isAdmin`, `isRegularUser`, `hasAdminAccess`, `isAuthenticated`, `getCurrentUserData`, `getRoleLabel`, `getRoleColor` | Role checks and Thai localized labels |
| `chatStorage.ts` | 508 | `getChatSessions`, `getChatSession`, `createChatSession`, `updateChatSession`, `deleteChatSession`, `addMessage`, `searchSessions`, `filterSessionsByDate`, `generateSessionId` | Dual storage: PostgreSQL API (logged-in) + localStorage (guest) |

---

## `app/history_chat/` — Chat History Page

```
app/history_chat/
├── 📄 page.tsx                  ← Full-page chat history viewer (373 lines)
└── 📄 layout.tsx                ← Layout wrapper
```

---

## `database/` — SQL Files

```
database/
├── 📄 schema.sql                ← Core schema: users, chat_sessions, chat_messages (97 lines)
├── 📄 complete_schema.sql       ← Full schema with comments & examples (201 lines)
├── 📄 migration_add_role.sql    ← Add role column to users (56 lines)
├── 📄 migration_user_status.sql ← Add approved/disabled columns (61 lines)
├── 📄 migration_planning_history.sql ← Create planning_history table (23 lines)
└── 📄 migration_file_apa.sql    ← Create file_apa_metadata table
```

---

## `lib/` — Shared Libraries

```
lib/
└── 📄 minio.ts                  ← MinIO client singleton (40 lines)
```

| Export | Signature | Purpose |
|---|---|---|
| `minioClient` | `Client` instance | Configured MinIO connection |
| `MINIO_BUCKET` | `string` | Default bucket name (`uploads`) |
| `ensureBucket()` | `async () → void` | Create bucket if not exists |
| `normalizePrefix(path)` | `(string) → string` | Clean folder path for MinIO |
| `buildObjectName(path, name)` | `(string, string) → string` | Build full object key |

---

## `types/` — Type Declarations

```
types/
└── 📄 csv-parse.d.ts           ← Module declaration for csv-parse/sync
```

---

## `scripts/` — Utility Scripts

```
scripts/
└── 📄 get_diabetes_schema.js   ← Script to inspect diabetes table schema
```

---

## File Size Summary

| Category | Files | Total Lines (approx) |
|---|---|---|
| **React Components** | 16 | ~6,100 |
| **API Routes** | 18 | ~3,500 |
| **Prompt Files** | 12 | ~5,500 (220KB) |
| **Utility Modules** | 4 | ~750 |
| **Admin Pages** | 12 | ~2,500 |
| **SQL Schemas** | 6 | ~500 |
| **Config/Build** | 7 | ~150 |
| **Library** | 1 | ~40 |
| **Total** | **79** | **~19,000** |
