# System Architecture — สสส. เพื่อนรักสุขภาพ (Chat-AIO)

AI-powered health consultation platform built for the Thai Health Promotion Foundation (สสส.).

---

## 1. Tech Stack

| Layer | Technology | Version / Detail |
|---|---|---|
| **Framework** | Next.js (App Router) | 16.x, `standalone` output |
| **Language** | TypeScript + JavaScript | `.tsx`/`.ts` for app, `.js` for prompt files |
| **UI Styling** | TailwindCSS | v4 |
| **Icons** | react-icons (Ionicons 5) | `io5` |
| **AI Engine** | Google Generative AI (Gemini) | `gemini-3-pro-preview`, `gemini-3-flash-preview` |
| **Database** | PostgreSQL | 16 (via `pg` connection pool) |
| **Object Storage** | MinIO | S3-compatible, port 9000/9001 |
| **Document Processing** | pdf-parse, mammoth | Dynamic imports for PDF/DOCX |
| **Charts** | Chart.js | CDN + `ChartRenderer` component |
| **Maps** | Leaflet + react-leaflet | Dynamic import (SSR-safe) |
| **Code Highlighting** | Prism.js | CDN |
| **DOCX Export** | docx + file-saver | Thai Government Standard format |
| **Markdown** | markdown-to-jsx | Custom renderer |
| **CSV Parsing** | csv-parse | Sync mode |
| **Containerization** | Docker + docker-compose | Multi-stage build |
| **External APIs** | Open-Meteo, ThaiJO | Weather forecast, academic research |

---

## 2. High-Level Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                          Browser (Client)                            │
│                                                                      │
│  ┌─────────┐  ┌──────────────┐  ┌─────────────┐  ┌──────────────┐  │
│  │ Sidebar  │  │ChatInterface │  │ AdminPages  │  │HistoryChat   │  │
│  │          │  │  (2172 ln)   │  │ (12 pages)  │  │              │  │
│  └────┬─────┘  └──────┬───────┘  └──────┬──────┘  └──────┬───────┘  │
│       │               │                 │                 │          │
│       └───────────────┴─────────────────┴─────────────────┘          │
│                               │                                      │
│              ┌────────────────┴────────────────┐                     │
│              │  Client-Side AI Calls (Gemini)  │                     │
│              │  • Tool Detection               │                     │
│              │  • API Planning                 │                     │
│              │  • File Selection               │                     │
│              │  • SSE Streaming                │                     │
│              └────────────────┬────────────────┘                     │
└───────────────────────────────┼──────────────────────────────────────┘
                                │ HTTP (port 3000)
┌───────────────────────────────┼──────────────────────────────────────┐
│                    Next.js API Routes (Server)                       │
│                                                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐            │
│  │ /api/auth│  │/api/chat │  │/api/files│  │/api/admin│            │
│  │ login    │  │ sessions │  │ upload   │  │ users    │            │
│  │ register │  │ messages │  │ apa      │  │ accident │            │
│  │ logout   │  │          │  │ download │  │ diabetes │            │
│  └────┬─────┘  └────┬─────┘  │ view     │  │ mental   │            │
│       │              │        └────┬─────┘  │ thaijo   │            │
│       │              │             │        │ weather  │            │
│       │              │             │        │ csv-imp  │            │
│       │              │             │        │ db-table │            │
│       │              │             │        └────┬─────┘            │
│  ┌────┼──────────────┼─────────────┼─────────────┼────┐             │
│  │    │    withAuth Middleware      │             │    │             │
│  │    │    (Base64 token → userId)  │             │    │             │
│  └────┼──────────────┼─────────────┼─────────────┼────┘             │
└───────┼──────────────┼─────────────┼─────────────┼──────────────────┘
        │              │             │             │
   ┌────▼────┐    ┌────▼────┐  ┌────▼────┐  ┌────▼────────────┐
   │PostgreSQL│    │PostgreSQL│  │  MinIO  │  │  External APIs  │
   │  users   │    │ sessions │  │ uploads │  │  • Gemini       │
   │          │    │ messages │  │ bucket  │  │  • Open-Meteo   │
   │          │    │ planning │  │         │  │  • ThaiJO       │
   └──────────┘    └──────────┘  └─────────┘  └─────────────────┘
```

---

## 3. Architecture Layers

### 3.1 Client Layer (Browser)

```
HomeClient.tsx
├── MobileHeader.tsx          ← Mobile hamburger menu
├── Sidebar.tsx               ← Navigation, chat history, login/logout, admin link
│   └── LoginPopup.tsx        ← Modal login/register form
└── ChatInterface.tsx         ← Main orchestrator (2172 lines)
    ├── ChatInputArea.tsx     ← Message input, file attach, tool menu (802 lines)
    ├── MessageList.tsx       ← Message display with actions
    │   ├── MessageContent.tsx ← Text rendering (Typewriter or Markdown)
    │   ├── ChartRenderer.tsx  ← Chart.js bar/line/pie/doughnut
    │   ├── TableRenderer.tsx  ← Dynamic table from JSON
    │   ├── MapRenderer.tsx    ← Leaflet map with accident points
    │   └── CodeBlock.tsx      ← Prism.js syntax highlighting
    └── ProjectPlan.tsx        ← Plan panel with DOCX export
```

### 3.2 API Layer (Server)

All API routes use Next.js App Router (`route.ts` files).

| Domain | Routes | Auth | Description |
|---|---|---|---|
| **Auth** | login, register, logout | None | User authentication |
| **User** | profile (GET/PUT) | `withAuth` | User profile management |
| **Chat** | sessions (GET/POST/DELETE) | `withAuth` | Chat session CRUD + messages |
| **Files** | upload, apa, download, view | Mixed | MinIO file ops + AI APA extraction |
| **Folders** | POST, DELETE | None | MinIO folder management |
| **Admin** | users, accident, diabetes, mental, thaijo, chatweather, csv-import, db-table | `withAuth` + `ensureAdmin` | Admin-only data features |
| **Weather** | forecast | None | Open-Meteo proxy |
| **Planning** | history | None | Planning history persistence |

### 3.3 Data Layer

| Store | Purpose | Access Pattern |
|---|---|---|
| **PostgreSQL** | Users, sessions, messages, planning history, file metadata, domain data (accident, diabetes, bipola) | `pg` Pool per route file |
| **MinIO** | Document storage (PDF, DOCX, images) | `minio` npm client |
| **localStorage** | Guest chat history, auth token, user data | Client-side JS |

### 3.4 External Services

| Service | Usage | Protocol |
|---|---|---|
| **Google Gemini API** | Chat, tool detection, API planning, file selection, APA extraction, SQL generation | HTTPS + SSE streaming |
| **Open-Meteo** | Weather forecast data | REST GET |
| **ThaiJO** | Thai academic journal search | REST POST (proxy) |

---

## 4. Data Flow Diagrams

### 4.1 Chat Message Flow

```
User types message
       │
       ▼
┌─────────────────┐
│  ChatInputArea   │
│  onSend()        │
└───────┬─────────┘
        │
        ▼
┌─────────────────────────────────────┐
│         ChatInterface.handleSend()   │
│                                      │
│  1. aiDetectTool(text)              │  ← Gemini Flash: classify intent
│     → "เขียนแผนงาน" | "สร้างกราฟ"  │     (plan/chart/summary/consult/compare)
│     → null (normal chat)            │
│                                      │
│  2. aiPlanAdminApiCalls(text)       │  ← Gemini Flash: decide APIs
│     → [{endpoint, payload}, ...]    │     (accident/weather/thaijo/diabetes/mental)
│                                      │
│  3. runPlannedAdminApis(plans)      │  ← Parallel fetch to /api/admin/*
│     → context string               │
│                                      │
│  4. searchRelevantFiles(text)       │  ← Gemini Flash: select docs from metadata
│     → file metadata array           │
│                                      │
│  5. Build final prompt:             │
│     PROMPT_* + context + files      │
│                                      │
│  6. Fetch Gemini Pro (SSE)          │  ← Direct client → Google API
│     → Stream text chunks            │
│                                      │
│  7. Post-process response:          │
│     • extractFollowUps              │
│     • sanitizeTail                  │
│     • simplifyReferenceLinks        │
│     • enforceReferenceProducer      │
│     • fixCitationSpacing            │
│                                      │
│  8. Save to session (DB/localStorage)│
└──────────────────────────────────────┘
        │
        ▼
┌──────────────────┐
│   MessageList     │
│   render messages │
│   (Typewriter     │
│    animation)     │
└──────────────────┘
```

### 4.2 AI Tool Router Flow

```
User message: "สร้างกราฟเบาหวาน"
       │
       ├──────────────────────────────────┐
       ▼                                  ▼
┌─────────────────┐            ┌──────────────────────┐
│  aiDetectTool() │            │ aiPlanAdminApiCalls() │
│  Gemini Flash   │            │ Gemini Flash          │
│  → "สร้างกราฟ"  │            │ → {useDiabetes: true, │
└────────┬────────┘            │    diabetesMessage:    │
         │                     │    "สร้างกราฟเบาหวาน"} │
         │                     └──────────┬─────────────┘
         │                                │
         │                     ┌──────────▼─────────────┐
         │                     │ POST /api/admin/diabetes│
         │                     │ • Gemini generates SQL  │
         │                     │ • Execute on PostgreSQL │
         │                     │ • Return rows + chart   │
         │                     └──────────┬─────────────┘
         │                                │
         └────────────┬───────────────────┘
                      ▼
         ┌────────────────────────┐
         │  Build final prompt     │
         │  PROMPT_CHART + context │
         │  + API results          │
         └────────────┬───────────┘
                      ▼
         ┌────────────────────────┐
         │  Gemini Pro response    │
         │  → Text + JSON:chart    │
         │  → ChartRenderer        │
         └────────────────────────┘
```

### 4.3 File Upload & APA Extraction Flow

```
Admin uploads PDF/DOCX
       │
       ▼
┌──────────────────┐
│  FileUploader     │
│  (drag & drop)    │
└───────┬──────────┘
        │ POST /api/files
        ▼
┌──────────────────────────────────┐
│  API: files/route.ts              │
│  1. Store file in MinIO           │
│  2. Extract text:                 │
│     • PDF → pdf-parse             │
│     • DOCX → mammoth              │
│  3. Send text to Gemini           │
│     → Extract APA metadata:       │
│       title, authors, abstract,   │
│       references, keywords,       │
│       projectInfo, researchers    │
│  4. Store metadata in PostgreSQL  │
│     (file_apa_metadata table)     │
└──────────────────────────────────┘
```

### 4.4 Authentication Flow

```
┌─────────────┐     POST /api/auth/login      ┌──────────────┐
│  LoginPopup  │ ──────────────────────────── ▶│  login/route  │
│  email +     │                               │  • Query DB   │
│  password    │                               │  • Check pwd  │
│              │◀ ──────────────────────────── │  • Check      │
│  Store in    │   {user, token:               │    approved   │
│  localStorage│    Base64(id:timestamp)}       │    & disabled │
└──────┬──────┘                                └──────────────┘
       │
       │  Subsequent API calls:
       │  Authorization: Bearer <Base64 token>
       ▼
┌──────────────┐
│  withAuth()   │  ← middleware.ts
│  Decode token │
│  Extract userId│
│  Pass to handler│
└──────────────┘
```

---

## 5. Docker Infrastructure

```yaml
Services:
┌─────────────────────────────────────────────────────────┐
│  docker-compose.yml                                      │
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │   app    │  │ postgres │  │  minio   │              │
│  │ Next.js  │  │ PG 16    │  │ MinIO    │              │
│  │ :3000    │  │ :5432    │  │ :9000    │              │
│  │          │  │          │  │ :9001    │              │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘              │
│       │              │             │                     │
│       │   depends_on │  depends_on │                     │
│       │   (healthy)  │  (healthy)  │                     │
│       └──────────────┴─────────────┘                     │
│                                                          │
│  Volumes:                                                │
│   • pgdata → /var/lib/postgresql/data                   │
│   • minio_data → /data                                  │
│   • ./database → /docker-entrypoint-initdb.d            │
│                                                          │
│  Network: default bridge                                │
└─────────────────────────────────────────────────────────┘
```

### Environment Variables

| Variable | Service | Default |
|---|---|---|
| `DB_HOST` | app | `postgres` (docker) / `localhost` |
| `DB_PORT` | app | `5432` |
| `DB_NAME` | app | `chat-aio` |
| `DB_USER` | app | `postgres` |
| `DB_PASSWORD` | app | `1234` |
| `MINIO_ENDPOINT` | app | `minio` (docker) / `localhost` |
| `MINIO_PORT` | app | `9000` |
| `MINIO_ACCESS_KEY` | app | `minioadmin` |
| `MINIO_SECRET_KEY` | app | `minioadmin` |
| `MINIO_BUCKET` | app | `uploads` |
| `NEXT_PUBLIC_GOOGLE_API_KEY` | app | (required) |
| `GOOGLE_API_KEY` | app | (fallback) |
| `GEMINI_MODEL` | app | `gemini-3-pro-preview` |
| `NEXT_PUBLIC_THAIJO_API_URL` | app | (required for ThaiJO) |
| `APA_MIN_TEXT_LENGTH_SKIP_VISION` | app | `1200` |
| `APA_MAX_MODEL_CONTENT_CHARS` | app | `12000` |
| `APA_ENABLE_VISION_FOR_PDF` | app | `false` |

---

## 6. Prompt System

The AI chat uses 12 specialized prompt files (`.js`) in `app/components/chat/`:

| File | Export | Purpose |
|---|---|---|
| `prompta.js` | `PROMPT_A` | Article original template |
| `promptb.js` | `PROMPT_B` | Disease surveillance guide |
| `promptc.js` | `PROMPT_C` | Disease situation report |
| `promptchat.js` | `PROMPT_CHAT` | General conversation |
| `promptplan.js` | `PROMPT_PLAN` | Project plan writing |
| `promptsearch.js` | `PROMPT_SEARCH` | Information search |
| `promptsummary.js` | `PROMPT_SUMMARY` | Document summarization |
| `promptconsult.js` | `PROMPT_CONSULT` | Expert consultation |
| `promptcompare.js` | `PROMPT_COMPARE` | Data comparison |
| `promptchart_doc.js` | `PROMPT_CHART_DOC` | Chart from documents |
| `promptdeepresearch.js` | `PROMPT_DEEPRESEARCH` | Deep research mode |
| `promptstepRead.js` | `PROMPT_STEP_READ` | Step-by-step reading |

---

## 7. State Management

The application uses **React local state** (no global state library):

| State Domain | Mechanism | Location |
|---|---|---|
| Auth (login status, token, user) | `localStorage` + component state | `utils/auth.ts`, `LoginPopup`, `Sidebar` |
| Chat messages | `useState` in `ChatInterface` | `ChatInterface.tsx` |
| Chat history | `useChatHistory` hook | `hooks/useChatHistory.ts` |
| Chat persistence | `chatStorage` utility (DB or localStorage) | `utils/chatStorage.ts` |
| Admin data | Per-page `useState` | Each admin `page.tsx` |
| File management | Component state in `FileManager` | `admin/components/FileManager.tsx` |
| UI state (sidebar, popups) | `useState` in `HomeClient` | `HomeClient.tsx` |
