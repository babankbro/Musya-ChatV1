# Improvement Plan — Phased Roadmap

Prioritized, actionable improvement roadmap for Chat-AIO organized into 5 phases, from critical security fixes to feature enhancements. Each item includes affected files, effort estimate, and code-level description.

---

## Phase Overview

| Phase | Focus | Items | Priority |
|---|---|---|---|
| **Phase 1** | Critical Security Fixes | 4 | 🔴 Must-do before production |
| **Phase 2** | Code Architecture | 6 | 🟡 High — reduce tech debt |
| **Phase 3** | Quality & Testing | 5 | 🟡 High — maintainability |
| **Phase 4** | Performance & Scalability | 4 | 🟢 Medium — optimization |
| **Phase 5** | Feature Enhancements | 5 | 🟢 Medium — product improvement |

---

## Phase 1: Critical Security Fixes 🔴

### 1.1 Hash Passwords with bcrypt

| Field | Detail |
|---|---|
| **Problem** | Passwords stored as plaintext in PostgreSQL. `bcrypt` is in `package.json` but never used. |
| **Files** | `app/api/auth/register/route.ts`, `app/api/auth/login/route.ts`, `app/api/admin/users/route.ts` |
| **Effort** | S (Small) |
| **Fix** | |

**Register route — hash before INSERT:**
```typescript
import bcrypt from 'bcrypt';
const hashedPassword = await bcrypt.hash(password, 10);
// Use hashedPassword in INSERT instead of password
```

**Login route — compare instead of equality:**
```typescript
import bcrypt from 'bcrypt';
const isMatch = await bcrypt.compare(password, user.password);
if (!isMatch) return NextResponse.json({message: 'Invalid'}, {status: 401});
```

**Migration for existing users:**
```sql
-- Run once to hash existing plaintext passwords (do via script)
-- UPDATE users SET password = crypt(password, gen_salt('bf')) WHERE ...
```

---

### 1.2 Replace Base64 Token with JWT

| Field | Detail |
|---|---|
| **Problem** | Token is `Base64(userId:timestamp)` — trivially forgeable by anyone who knows a valid userId. No signature, no expiry, no refresh. |
| **Files** | `app/api/auth/login/route.ts`, `app/api/auth/register/route.ts`, `app/utils/middleware.ts`, `app/utils/auth.ts` |
| **Effort** | M (Medium) |
| **Fix** | |

**Install:**
```bash
npm install jose
```

**Token creation (login/register routes):**
```typescript
import { SignJWT } from 'jose';

const secret = new TextEncoder().encode(process.env.JWT_SECRET);
const token = await new SignJWT({ userId: user.id, role: user.role })
  .setProtectedHeader({ alg: 'HS256' })
  .setExpirationTime('7d')
  .sign(secret);
```

**Token verification (middleware.ts):**
```typescript
import { jwtVerify } from 'jose';

const secret = new TextEncoder().encode(process.env.JWT_SECRET);
const { payload } = await jwtVerify(token, secret);
const user = { id: payload.userId as number, role: payload.role as string };
```

**Environment:**
```env
JWT_SECRET=your-random-secret-at-least-32-chars
```

---

### 1.3 Move Gemini API Calls to Server-Side

| Field | Detail |
|---|---|
| **Problem** | `NEXT_PUBLIC_GOOGLE_API_KEY` exposes the Google API key in the browser bundle. Client-side code calls `generativelanguage.googleapis.com` directly from `ChatInterface.tsx`. |
| **Files** | `app/components/chat/ChatInterface.tsx`, new file `app/api/ai/chat/route.ts` |
| **Effort** | L (Large) |
| **Fix** | |

1. **Create server-side AI proxy route:**
```
app/api/ai/
├── chat/route.ts          ← Main chat (SSE streaming)
├── detect-tool/route.ts   ← Tool detection
├── plan-apis/route.ts     ← API planning
└── select-files/route.ts  ← File selection
```

2. **Move all Gemini fetch calls** from `ChatInterface.tsx` to these server routes.

3. **Rename env var:** `GOOGLE_API_KEY` (no `NEXT_PUBLIC_` prefix) so it's server-only.

4. **Client calls local API** instead of Google directly:
```typescript
// Before (client → Google):
const response = await fetch(`https://generativelanguage.googleapis.com/...?key=${API_KEY}`, ...);

// After (client → server → Google):
const response = await fetchWithAuth('/api/ai/chat', {
  method: 'POST',
  body: JSON.stringify({ message, context, prompt }),
});
```

---

### 1.4 Sandbox AI-Generated SQL

| Field | Detail |
|---|---|
| **Problem** | Gemini generates SQL from natural language that is executed directly via `pool.query()`. If AI is prompt-injected or generates `DROP TABLE`, it executes. |
| **Files** | `app/api/admin/accident/route.ts`, `app/api/admin/diabetes/route.ts`, `app/api/admin/mental/route.ts` |
| **Effort** | M (Medium) |
| **Fix** | |

**Option A: Read-only PostgreSQL user (recommended):**
```sql
CREATE ROLE readonly_user WITH LOGIN PASSWORD 'readonly_pass';
GRANT CONNECT ON DATABASE "chat-aio" TO readonly_user;
GRANT USAGE ON SCHEMA public TO readonly_user;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO readonly_user;
```
Use a separate read-only pool for AI-generated SQL execution.

**Option B: SQL validation before execution:**
```typescript
function validateAiSql(sql: string): boolean {
  const forbidden = /\b(DROP|DELETE|UPDATE|INSERT|ALTER|CREATE|TRUNCATE|GRANT|REVOKE)\b/i;
  if (forbidden.test(sql)) return false;
  if (!sql.trim().toUpperCase().startsWith('SELECT')) return false;
  return true;
}
```

**Option C: Combine both** — read-only user + validation + query timeout:
```typescript
const readonlyPool = new Pool({ ...config, user: 'readonly_user' });
const result = await readonlyPool.query({ text: validatedSql, timeout: 10000 });
```

---

## Phase 2: Code Architecture 🟡

### 2.1 Create Shared Database Pool Singleton

| Field | Detail |
|---|---|
| **Problem** | 15 API route files each create their own `new Pool({...})` with identical config. |
| **Files** | New: `lib/db.ts`. Modify: all 15 API route files. |
| **Effort** | S (Small) |
| **Fix** | |

**Create `lib/db.ts`:**
```typescript
import { Pool } from 'pg';

export const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'chat-aio',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '1234',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

**In each route file, replace:**
```typescript
// Before:
const pool = new Pool({ host: process.env.DB_HOST || 'localhost', ... });

// After:
import { pool } from '@/lib/db';
```

---

### 2.2 Create Shared Auth Utilities for API Routes

| Field | Detail |
|---|---|
| **Problem** | `ensureAdmin()` duplicated in 8 files. `parseToken()` reimplemented in `mental/route.ts`. |
| **Files** | New: `lib/auth.ts`. Modify: 8 admin route files. |
| **Effort** | S (Small) |
| **Fix** | |

**Create `lib/auth.ts`:**
```typescript
import { pool } from '@/lib/db';
import { withAuth } from '@/app/utils/middleware';

export async function ensureAdmin(userId: number): Promise<void> {
  const res = await pool.query('SELECT role FROM users WHERE id = $1', [userId]);
  if (res.rows?.[0]?.role !== 'admin') throw new Error('FORBIDDEN');
}

export function withAdminAuth(handler: AuthHandler) {
  return withAuth(async (req, user) => {
    await ensureAdmin(user.id);
    return handler(req, user);
  });
}
```

**In each admin route file, replace:**
```typescript
// Before:
async function ensureAdmin(userId: number) { ... }
export const POST = withAuth(async (req, user) => {
  await ensureAdmin(user.id);
  ...
});

// After:
import { withAdminAuth } from '@/lib/auth';
export const POST = withAdminAuth(async (req, user) => {
  ...
});
```

---

### 2.3 Decompose ChatInterface.tsx (2172 lines)

| Field | Detail |
|---|---|
| **Problem** | Single component handles AI routing, SSE parsing, session management, text post-processing, file search, and UI rendering. |
| **Files** | `app/components/chat/ChatInterface.tsx` → split into 4-5 files |
| **Effort** | L (Large) |
| **Fix** | |

**Proposed decomposition:**

```
app/components/chat/
├── ChatInterface.tsx         ← Slim orchestrator (~200 lines)
├── hooks/
│   ├── useAIRouter.ts        ← aiDetectTool, aiPlanAdminApiCalls, runPlannedAdminApis
│   ├── useGeminiStream.ts    ← readGeminiSseText, SSE parsing
│   ├── useFileSearch.ts      ← searchRelevantFiles
│   └── useSessionManager.ts  ← Session load/save, URL param handling
├── utils/
│   └── textPostProcess.ts    ← extractFollowUps, sanitizeTail, fixCitations, etc.
```

Each hook returns functions and state. `ChatInterface.tsx` composes them:
```typescript
export const ChatInterface = ({ onSelectSession }: ChatInterfaceProps) => {
  const { detectTool, planApiCalls, runApis } = useAIRouter();
  const { streamGemini } = useGeminiStream();
  const { searchFiles } = useFileSearch();
  const { loadSession, saveMessage } = useSessionManager();
  // ... slim UI rendering
};
```

---

### 2.4 Decompose ChatInputArea.tsx (802 lines)

| Field | Detail |
|---|---|
| **Problem** | Single file handles text input, file attachment, tool menu, voice recording, camera, and all popup menus. |
| **Files** | `app/components/chat/inputArea/ChatInputArea.tsx` → split into 3-4 files |
| **Effort** | M (Medium) |
| **Fix** | |

**Proposed split:**
```
inputArea/
├── ChatInputArea.tsx    ← Main container (~150 lines)
├── ToolMenu.tsx         ← Tool selection popup
├── FileAttachment.tsx   ← File preview + drag & drop
└── VoiceInput.tsx       ← Voice recording UI
```

---

### 2.5 Convert Prompt Files to TypeScript

| Field | Detail |
|---|---|
| **Problem** | 12 prompt files are `.js` with no type safety. |
| **Files** | All `prompt*.js` files in `app/components/chat/` |
| **Effort** | S (Small) |
| **Fix** | |

1. Rename `prompt*.js` → `prompt*.ts`
2. Add type annotations:
```typescript
export const PROMPT_CHAT: string = `...`;
```
3. Move to `lib/prompts/` for better organization:
```
lib/prompts/
├── index.ts        ← Re-exports all prompts
├── chat.ts
├── plan.ts
├── search.ts
├── ...
```

---

### 2.6 Add Client-Side Admin Route Protection

| Field | Detail |
|---|---|
| **Problem** | Admin pages (`/admin/*`) have no client-side guard. Non-admin users can navigate to them (API calls fail but UI loads). |
| **Files** | New: `app/admin/layout.tsx` or `middleware.ts` (Next.js middleware) |
| **Effort** | S (Small) |
| **Fix** | |

**Option A: Admin layout wrapper:**
```typescript
// app/admin/layout.tsx
'use client';
import { hasAdminAccess } from '@/app/utils/roleUtils';
import { redirect } from 'next/navigation';

export default function AdminLayout({ children }) {
  if (!hasAdminAccess()) redirect('/');
  return <>{children}</>;
}
```

**Option B: Next.js middleware:**
```typescript
// middleware.ts (root)
export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/admin')) {
    // Check for admin token/role
  }
}
```

---

## Phase 3: Quality & Testing 🟡

### 3.1 Add Unit & Integration Tests

| Field | Detail |
|---|---|
| **Problem** | Zero test files in the project. |
| **Files** | New: `__tests__/` directory |
| **Effort** | L (Large, ongoing) |
| **Fix** | |

**Install:**
```bash
npm install -D jest @testing-library/react @testing-library/jest-dom ts-jest
```

**Priority test targets:**
1. `utils/auth.ts` — unit tests for token functions
2. `utils/chatStorage.ts` — unit tests for session CRUD
3. `api/auth/login/route.ts` — integration test for login flow
4. `api/auth/register/route.ts` — integration test for registration
5. `api/chat/sessions/route.ts` — integration test for session CRUD

**Example test:**
```typescript
// __tests__/utils/auth.test.ts
import { isUserLoggedIn, getCurrentUser } from '@/app/utils/auth';

describe('auth utils', () => {
  beforeEach(() => localStorage.clear());
  
  test('isUserLoggedIn returns false when no user in localStorage', () => {
    expect(isUserLoggedIn()).toBe(false);
  });
  
  test('getCurrentUser returns parsed user data', () => {
    localStorage.setItem('user', JSON.stringify({ id: 1, name: 'Test' }));
    expect(getCurrentUser()).toEqual({ id: 1, name: 'Test' });
  });
});
```

---

### 3.2 Replace CDN Scripts with npm Packages

| Field | Detail |
|---|---|
| **Problem** | Chart.js and Prism.js loaded via `<script>` tags in `layout.tsx`. Accessed as `window.Chart` and `window.Prism`. No version control, no tree-shaking. |
| **Files** | `app/layout.tsx`, `app/components/chat/chatMessage/ChartRenderer.tsx`, `app/components/chat/chatMessage/CodeBlock.tsx` |
| **Effort** | M (Medium) |
| **Fix** | |

**Install:**
```bash
npm install chart.js prismjs
npm install -D @types/prismjs
```

**ChartRenderer.tsx:**
```typescript
// Before:
const Chart = (window as any).Chart;

// After:
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);
```

**CodeBlock.tsx:**
```typescript
// Before:
(window as any).Prism.highlightElement(codeRef.current);

// After:
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';
Prism.highlightElement(codeRef.current);
```

**layout.tsx:** Remove CDN `<script>` tags.

---

### 3.3 Add State Management (React Context or Zustand)

| Field | Detail |
|---|---|
| **Problem** | Auth state, chat state, and UI state managed via prop drilling and `localStorage` reads in multiple components. |
| **Files** | New: `app/contexts/` or `app/stores/` |
| **Effort** | M (Medium) |
| **Fix** | |

**Option A: React Context (no extra dep):**
```typescript
// app/contexts/AuthContext.tsx
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getCurrentUser());
  const [isLoggedIn, setIsLoggedIn] = useState(isUserLoggedIn());
  
  return (
    <AuthContext.Provider value={{ user, isLoggedIn, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
```

**Option B: Zustand (lightweight):**
```bash
npm install zustand
```
```typescript
// app/stores/authStore.ts
import { create } from 'zustand';
export const useAuthStore = create((set) => ({
  user: null,
  isLoggedIn: false,
  login: (user, token) => { ... },
  logout: () => { ... },
}));
```

---

### 3.4 Add ESLint Rules for Code Quality

| Field | Detail |
|---|---|
| **Problem** | `any` type used extensively. No strict TypeScript rules enforced. |
| **Files** | `eslint.config.mjs`, `tsconfig.json` |
| **Effort** | S (Small) |
| **Fix** | |

```javascript
// eslint.config.mjs additions:
{
  rules: {
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/no-unused-vars': 'error',
    'no-console': ['warn', { allow: ['warn', 'error'] }],
  }
}
```

---

### 3.5 Add API Input Validation Library

| Field | Detail |
|---|---|
| **Problem** | Request body validation is manual and inconsistent across routes. |
| **Files** | All API routes |
| **Effort** | M (Medium) |
| **Fix** | |

**Install:**
```bash
npm install zod
```

**Example for login route:**
```typescript
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  const body = loginSchema.safeParse(await req.json());
  if (!body.success) return NextResponse.json({ errors: body.error.issues }, { status: 400 });
  const { email, password } = body.data;
  // ...
}
```

---

## Phase 4: Performance & Scalability 🟢

### 4.1 Add Response Caching

| Field | Detail |
|---|---|
| **Problem** | Identical requests (weather, ThaiJO, file lists) re-fetch every time. |
| **Files** | New: `lib/cache.ts`. Modify: `weather/route.ts`, `admin/thaijo/route.ts` |
| **Effort** | M (Medium) |
| **Fix** | |

**Simple in-memory cache:**
```typescript
// lib/cache.ts
const cache = new Map<string, { data: any; expires: number }>();

export function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry || Date.now() > entry.expires) { cache.delete(key); return null; }
  return entry.data as T;
}

export function setCache(key: string, data: any, ttlMs: number): void {
  cache.set(key, { data, expires: Date.now() + ttlMs });
}
```

**Usage in weather route:**
```typescript
const cacheKey = `weather:${lat}:${lon}:${days}`;
const cached = getCached(cacheKey);
if (cached) return NextResponse.json(cached);
// ... fetch from Open-Meteo
setCache(cacheKey, result, 30 * 60 * 1000); // 30 min TTL
```

---

### 4.2 Optimize Bundle Size

| Field | Detail |
|---|---|
| **Problem** | 12 prompt files (~220KB) bundled client-side. `docx` library is large. |
| **Files** | Prompt files, `ChatInterface.tsx`, `ProjectPlan.tsx` |
| **Effort** | M (Medium) |
| **Fix** | |

1. **Move prompts server-side** (after Phase 1.3 — AI proxy routes):
   - Prompts stay on server, never sent to client bundle.

2. **Dynamic import for docx:**
```typescript
// ProjectPlan.tsx
const handleExportDocx = async () => {
  const { Document, Packer, Paragraph, ... } = await import('docx');
  const { saveAs } = await import('file-saver');
  // ... rest of export logic
};
```

3. **Lazy load heavy components:**
```typescript
const ProjectPlan = dynamic(() => import('./chatMessage/ProjectPlan'), { ssr: false });
const MapRenderer = dynamic(() => import('./chatMessage/MapRenderer'), { ssr: false });
```

---

### 4.3 Remove Runtime Column Detection

| Field | Detail |
|---|---|
| **Problem** | `user/profile/route.ts` and `admin/users/route.ts` query `information_schema.columns` on every request to check if `approved`/`disabled` columns exist. |
| **Files** | `app/api/user/profile/route.ts`, `app/api/admin/users/route.ts`, `app/api/auth/login/route.ts` |
| **Effort** | S (Small) |
| **Fix** | |

**Option A:** Ensure migrations always run (Docker initdb handles this). Remove runtime checks and assume columns exist.

**Option B:** Check once at startup and cache:
```typescript
let schemaChecked = false;
let hasApproved = false;
let hasDisabled = false;

async function checkSchema() {
  if (schemaChecked) return;
  // ... query information_schema once
  schemaChecked = true;
}
```

---

### 4.4 Add Database Connection Health Check

| Field | Detail |
|---|---|
| **Problem** | No health check endpoint. Connection failures only discovered when users make requests. |
| **Files** | New: `app/api/health/route.ts` |
| **Effort** | S (Small) |
| **Fix** | |

```typescript
// app/api/health/route.ts
import { pool } from '@/lib/db';

export async function GET() {
  try {
    await pool.query('SELECT 1');
    return NextResponse.json({ status: 'ok', db: 'connected' });
  } catch (e) {
    return NextResponse.json({ status: 'error', db: 'disconnected' }, { status: 503 });
  }
}
```

---

## Phase 5: Feature Enhancements 🟢

### 5.1 Add Database Migration Tool

| Field | Detail |
|---|---|
| **Problem** | Manual SQL migration files with no versioning or rollback. |
| **Files** | `database/`, `package.json` |
| **Effort** | M (Medium) |
| **Fix** | |

**Option A: Drizzle ORM (lightweight, SQL-first):**
```bash
npm install drizzle-orm drizzle-kit
```

**Option B: Prisma (full ORM):**
```bash
npm install prisma @prisma/client
npx prisma init
```

Both provide: schema versioning, migration generation, type-safe queries, rollback support.

---

### 5.2 Expand Geography Data

| Field | Detail |
|---|---|
| **Problem** | `weather/route.ts` only has 4 hardcoded Thai provinces with limited districts. |
| **Files** | `app/api/weather/route.ts` |
| **Effort** | M (Medium) |
| **Fix** | |

Options:
1. Import full Thai administrative data from a JSON/DB source (77 provinces, 928 districts)
2. Use a geocoding API (Google Maps, Nominatim) to resolve province names to coordinates
3. Store geography data in PostgreSQL table instead of hardcoded

---

### 5.3 Add Email Verification

| Field | Detail |
|---|---|
| **Problem** | No email verification on registration. Any email accepted. |
| **Files** | `app/api/auth/register/route.ts`, new email service |
| **Effort** | M (Medium) |
| **Fix** | |

1. Add `email_verified` column to `users`
2. Generate verification token on registration
3. Send verification email (via Nodemailer or service like Resend)
4. Create `/api/auth/verify?token=xxx` endpoint
5. Block login until email verified

---

### 5.4 Add Rate Limiting

| Field | Detail |
|---|---|
| **Problem** | No brute-force protection on login, registration, or AI endpoints. |
| **Files** | New middleware or per-route limiter |
| **Effort** | S (Small) |
| **Fix** | |

**Simple in-memory rate limiter:**
```typescript
// lib/rateLimit.ts
const requests = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(ip: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = requests.get(ip);
  if (!entry || now > entry.resetAt) {
    requests.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count++;
  return true;
}
```

---

### 5.5 Add CSRF Protection

| Field | Detail |
|---|---|
| **Problem** | No CSRF tokens. API relies on Bearer token in Authorization header (somewhat CSRF-resistant) but localStorage tokens can be read by XSS. |
| **Files** | Auth flow, API middleware |
| **Effort** | M (Medium) |
| **Fix** | |

After migrating to JWT (Phase 1.2), consider:
1. Store JWT in httpOnly cookie instead of localStorage
2. Add CSRF token to forms/requests
3. Validate `Origin`/`Referer` headers on state-changing requests

---

## Implementation Priority Matrix

```
                    HIGH IMPACT
                        │
    ┌───────────────────┼───────────────────┐
    │                   │                   │
    │  1.1 bcrypt       │  1.3 API key      │
    │  1.2 JWT          │  2.3 Decompose    │
    │  1.4 SQL sandbox  │      ChatInterface│
    │  2.1 Shared pool  │                   │
    │  2.2 Shared auth  │                   │
LOW │                   │                   │ HIGH
EFFORT──────────────────┼───────────────────EFFORT
    │                   │                   │
    │  3.4 ESLint rules │  3.1 Tests        │
    │  4.3 Remove       │  3.2 CDN → npm    │
    │      col detection│  4.2 Bundle opt   │
    │  4.4 Health check │  5.1 Migrations   │
    │  2.6 Admin guard  │  3.3 State mgmt   │
    │                   │                   │
    └───────────────────┼───────────────────┘
                        │
                    LOW IMPACT
```

**Recommended execution order:**
1. 1.1 → 1.2 → 1.4 → 2.1 → 2.2 (security + shared modules, 1-2 days)
2. 1.3 → 2.3 (API proxy + decompose, 3-5 days)
3. 3.1 → 3.2 → 3.5 (tests + CDN + validation, 2-3 days)
4. 4.1 → 4.3 → 4.4 (caching + cleanup, 1 day)
5. 5.1 → 5.4 → 5.5 (migrations + rate limit + CSRF, 2-3 days)

**Total estimated effort: ~2-3 weeks for a single developer.**
