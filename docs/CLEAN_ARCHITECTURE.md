# Clean Architecture Design — Chat-AIO

A layered architecture blueprint for Chat-AIO that decouples business logic from frameworks, databases, and external services — making the codebase flexible, testable, and maintainable.

---

## Table of Contents

1. [Current Architecture Problems](#1-current-architecture-problems)
2. [Clean Architecture Overview](#2-clean-architecture-overview)
3. [Dependency Rule](#3-dependency-rule)
4. [Layer Definitions](#4-layer-definitions)
5. [Proposed Directory Structure](#5-proposed-directory-structure)
6. [Refactoring Examples](#6-refactoring-examples)
7. [Component Decomposition Strategy](#7-component-decomposition-strategy)
8. [Migration Strategy](#8-migration-strategy)
9. [Dependency Injection in Next.js](#9-dependency-injection-in-nextjs)
10. [Testing Strategy per Layer](#10-testing-strategy-per-layer)

---

## 1. Current Architecture Problems

### 1.1 Duplicated Database Pool (~15 copies)

Every API route creates its own `pg.Pool` with identical configuration:

```
app/api/auth/login/route.ts        → new Pool({host, port, ...})
app/api/auth/register/route.ts     → new Pool({host, port, ...})  (same config)
app/api/chat/sessions/route.ts     → new Pool({host, port, ...})  (same config)
app/api/admin/diabetes/route.ts    → new Pool({host, port, ...})  (same config)
app/api/admin/accident/route.ts    → new Pool({host, port, ...})  (same config)
app/api/admin/mental/route.ts      → new Pool({host, port, ...})  (same config)
app/api/admin/users/route.ts       → new Pool({host, port, ...})  (same config)
app/api/admin/chatweather/route.ts → new Pool({host, port, ...})  (same config)
app/api/admin/csv-import/route.ts  → new Pool({host, port, ...})  (same config)
app/api/admin/db-table/route.ts    → new Pool({host, port, ...})  (same config)
app/api/files/route.ts             → new Pool({host, port, ...})  (same config)
app/api/files/apa/route.ts         → new Pool({host, port, ...})  (same config)
app/api/planning/history/route.ts  → new Pool({host, port, ...})  (same config)
app/api/user/profile/route.ts      → new Pool({host, port, ...})  (same config)
```

**Impact:** ~14 lines × 15 files = 210 lines of pure duplication. Changing DB config requires editing 15 files.

### 1.2 Duplicated `ensureAdmin()` Function

Each admin route re-implements the same admin check:

```typescript
// Copy-pasted in: diabetes, accident, mental, chatweather, csv-import, db-table, users
async function ensureAdmin(userId: number) {
  const res = await pool.query('SELECT role FROM users WHERE id = $1', [userId]);
  const role = res.rows?.[0]?.role || 'user';
  if (role !== 'admin') throw new Error('FORBIDDEN');
}
```

**Impact:** 7+ identical copies. A role system change requires editing all of them.

### 1.3 God Component — `ChatInterface.tsx` (2,172 lines)

Single file handles:
- AI tool detection & routing
- API call planning & execution
- SSE streaming to Gemini
- Post-processing (follow-ups, sanitization, citations)
- Session management (create, load, save)
- File selection logic
- UI state management (loading, typing, scroll)

**Impact:** Impossible to test individual concerns, high merge conflict risk, steep onboarding curve.

### 1.4 No Separation of Concerns in Routes

API routes mix 4 responsibilities in one function:

```
┌──────────────────────────────────────────┐
│  route.ts (current)                       │
│                                           │
│  1. HTTP parsing (req.json, searchParams) │
│  2. Authorization (ensureAdmin, withAuth) │
│  3. Business logic (AI prompts, SQL gen)  │
│  4. Data access (pool.query, MinIO ops)   │
│                                           │
│  All in one function body                 │
└──────────────────────────────────────────┘
```

### 1.5 No Contracts / Interfaces

- No TypeScript interfaces for repositories or services
- Components directly call `fetch('/api/...')` with no abstraction
- Swapping PostgreSQL for another DB would require rewriting every route
- No way to mock data access in tests

---

## 2. Clean Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                      │
│                    ┌───────────────────────┐                         │
│                    │       Domain          │                         │
│                    │  Entities, Interfaces │                         │
│                    │  Value Objects        │                         │
│                    └───────────┬───────────┘                         │
│                                │                                     │
│                    ┌───────────▼───────────┐                         │
│                    │      Use Cases        │                         │
│                    │  Application Logic    │                         │
│                    │  Orchestration        │                         │
│                    └───────────┬───────────┘                         │
│                                │                                     │
│              ┌─────────────────┼─────────────────┐                   │
│              │                 │                  │                   │
│    ┌─────────▼────────┐ ┌─────▼──────┐ ┌────────▼─────────┐        │
│    │  Infrastructure  │ │ Adapters   │ │  Presentation    │        │
│    │  • PostgreSQL    │ │ • Gemini   │ │  • API Routes    │        │
│    │  • MinIO         │ │ • Open-Met │ │  • React Pages   │        │
│    │  • localStorage  │ │ • ThaiJO   │ │  • Components    │        │
│    └──────────────────┘ └────────────┘ └──────────────────┘        │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

**Key principle:** Inner layers define interfaces. Outer layers implement them. Dependencies always point inward.

---

## 3. Dependency Rule

```
                    DEPENDS ON
                    ─────────►

  Presentation ──► Use Cases ──► Domain
       │                │
       │                │
       ▼                ▼
  Infrastructure   Infrastructure
  (implements       (implements
   domain            domain
   interfaces)       interfaces)

  ✅ API Route    → imports UseCase    → imports Entity
  ✅ Repository   → implements IRepository (defined in Domain)
  ✅ UseCase      → depends on IRepository (interface only)

  ❌ Domain       → imports pg Pool        (NEVER)
  ❌ UseCase      → imports NextResponse   (NEVER)
  ❌ Entity       → imports MinIO Client   (NEVER)
```

**Rule:** Code in an inner layer MUST NOT import from an outer layer. The Domain layer has ZERO external dependencies.

---

## 4. Layer Definitions

### 4.1 Domain Layer — `domain/`

Contains pure business entities, interfaces (contracts), and value objects. **No imports from `pg`, `minio`, `next/server`, or any framework.**

| Item | Type | Purpose |
|---|---|---|
| `User` | Entity | User properties: id, name, email, role, approved, disabled |
| `ChatSession` | Entity | Session with messages, title, timestamps |
| `ChatMessage` | Entity | Message with role, content, attachments |
| `FileMetadata` | Entity | APA metadata, file info |
| `IUserRepository` | Interface | Contract for user data access |
| `IChatRepository` | Interface | Contract for chat session/message data access |
| `IFileRepository` | Interface | Contract for file metadata + storage |
| `IAIService` | Interface | Contract for AI operations (generate, detectTool, planAPIs) |
| `IStorageService` | Interface | Contract for object storage (upload, download, delete) |
| `UserRole` | Value Object | `'admin' | 'user'` with helper methods |
| `AuthToken` | Value Object | Token creation/validation contract |

### 4.2 Use Cases Layer — `usecases/`

Application-specific business rules. Orchestrates domain entities via interfaces. **No imports from `pg`, `minio`, `next/server`.**

| Use Case | Inputs | Outputs | Dependencies (interfaces) |
|---|---|---|---|
| `LoginUseCase` | email, password | User + token | `IUserRepository`, `IAuthService` |
| `RegisterUseCase` | name, email, password | User + token | `IUserRepository`, `IAuthService` |
| `CreateChatSessionUseCase` | userId, title | ChatSession | `IChatRepository` |
| `SendMessageUseCase` | sessionId, message, files | AI response | `IChatRepository`, `IAIService`, `IFileRepository` |
| `UploadFileUseCase` | file, folder | FileMetadata | `IStorageService`, `IFileRepository`, `IAIService` |
| `QueryDomainDataUseCase` | domain, message | QueryResult | `IAIService`, `IDomainRepository` |
| `ManageUsersUseCase` | action, userId | User | `IUserRepository` |
| `ImportCSVUseCase` | csvData, tableName | ImportResult | `IDomainRepository` |

### 4.3 Infrastructure Layer — `infrastructure/`

Concrete implementations of domain interfaces. **This is the only layer that imports `pg`, `minio`, `@google/generative-ai`, etc.**

| Implementation | Implements | External Dep |
|---|---|---|
| `PgUserRepository` | `IUserRepository` | `pg` Pool |
| `PgChatRepository` | `IChatRepository` | `pg` Pool |
| `PgFileRepository` | `IFileRepository` | `pg` Pool |
| `PgDomainRepository` | `IDomainRepository` | `pg` Pool |
| `MinioStorageService` | `IStorageService` | `minio` Client |
| `GeminiAIService` | `IAIService` | `@google/generative-ai` |
| `OpenMeteoAdapter` | `IWeatherService` | HTTP fetch |
| `ThaiJOAdapter` | `IJournalService` | HTTP fetch |
| `BcryptAuthService` | `IAuthService` | `bcrypt` |
| `JWTTokenService` | `ITokenService` | `jose` |
| `DatabasePool` | (singleton) | `pg` — **single shared Pool** |

### 4.4 Presentation Layer — `app/` (existing Next.js structure)

Thin wrappers that parse HTTP requests, call use cases, and format responses. **Route handlers become 10-20 lines each.**

---

## 5. Proposed Directory Structure

```
Chat-/
├── domain/                          ← NEW: Pure business logic (zero deps)
│   ├── entities/
│   │   ├── User.ts                  ← User entity class
│   │   ├── ChatSession.ts           ← ChatSession entity
│   │   ├── ChatMessage.ts           ← ChatMessage entity
│   │   ├── FileMetadata.ts          ← File + APA metadata entity
│   │   └── DomainData.ts            ← Generic domain query result
│   │
│   ├── interfaces/                  ← Contracts (ports)
│   │   ├── IUserRepository.ts
│   │   ├── IChatRepository.ts
│   │   ├── IFileRepository.ts
│   │   ├── IDomainRepository.ts
│   │   ├── IAIService.ts
│   │   ├── IStorageService.ts
│   │   ├── IAuthService.ts
│   │   ├── IWeatherService.ts
│   │   └── IJournalService.ts
│   │
│   └── value-objects/
│       ├── UserRole.ts
│       └── AuthToken.ts
│
├── usecases/                        ← NEW: Application logic
│   ├── auth/
│   │   ├── LoginUseCase.ts
│   │   └── RegisterUseCase.ts
│   ├── chat/
│   │   ├── CreateSessionUseCase.ts
│   │   ├── SendMessageUseCase.ts
│   │   └── GetSessionsUseCase.ts
│   ├── files/
│   │   ├── UploadFileUseCase.ts
│   │   └── ExtractAPAUseCase.ts
│   ├── admin/
│   │   ├── QueryDomainDataUseCase.ts
│   │   ├── ManageUsersUseCase.ts
│   │   └── ImportCSVUseCase.ts
│   └── weather/
│       └── GetForecastUseCase.ts
│
├── infrastructure/                  ← NEW: External implementations
│   ├── database/
│   │   ├── pool.ts                  ← Single shared pg Pool (replaces 15 copies)
│   │   ├── PgUserRepository.ts
│   │   ├── PgChatRepository.ts
│   │   ├── PgFileRepository.ts
│   │   └── PgDomainRepository.ts
│   ├── storage/
│   │   └── MinioStorageService.ts   ← Wraps current lib/minio.ts
│   ├── ai/
│   │   └── GeminiAIService.ts       ← All Gemini calls centralized
│   ├── external/
│   │   ├── OpenMeteoAdapter.ts
│   │   └── ThaiJOAdapter.ts
│   ├── auth/
│   │   ├── BcryptAuthService.ts
│   │   └── JWTTokenService.ts
│   └── di/
│       └── container.ts             ← Dependency injection wiring
│
├── app/                             ← EXISTING: Presentation (thin wrappers)
│   ├── api/                         ← Route handlers become thin
│   ├── components/                  ← UI components (decomposed)
│   ├── hooks/
│   └── utils/
│
├── lib/                             ← EXISTING: Keep minio.ts (move to infra later)
└── database/                        ← EXISTING: SQL schemas
```

---

## 6. Refactoring Examples

### 6.1 Shared Database Pool (eliminate 15 duplicates)

**Before** (repeated in every route):
```typescript
// app/api/admin/diabetes/route.ts (and 14 other files)
const pool = new Pool({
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

**After** — single file:
```typescript
// infrastructure/database/pool.ts
import { Pool } from 'pg';

let pool: Pool | null = null;

export function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_NAME || 'chat-aio',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || '1234',
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });
  }
  return pool;
}
```

All routes import: `import { getPool } from '@/infrastructure/database/pool';`

### 6.2 Repository Pattern — User

**Domain interface:**
```typescript
// domain/interfaces/IUserRepository.ts
import { User } from '../entities/User';

export interface IUserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: number): Promise<User | null>;
  create(name: string, email: string, hashedPassword: string): Promise<User>;
  updateLastLogin(id: number): Promise<void>;
  getRole(id: number): Promise<string>;
  listAll(page: number, limit: number): Promise<{ users: User[]; total: number }>;
  updateApproval(id: number, approved: boolean): Promise<void>;
  updateDisabled(id: number, disabled: boolean): Promise<void>;
}
```

**Infrastructure implementation:**
```typescript
// infrastructure/database/PgUserRepository.ts
import { IUserRepository } from '@/domain/interfaces/IUserRepository';
import { User } from '@/domain/entities/User';
import { getPool } from './pool';

export class PgUserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<User | null> {
    const pool = getPool();
    const result = await pool.query(
      'SELECT id, name, email, password, role, approved, disabled FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0] ? User.fromRow(result.rows[0]) : null;
  }

  async findById(id: number): Promise<User | null> {
    const pool = getPool();
    const result = await pool.query(
      'SELECT id, name, email, role, approved, disabled FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0] ? User.fromRow(result.rows[0]) : null;
  }

  async create(name: string, email: string, hashedPassword: string): Promise<User> {
    const pool = getPool();
    const result = await pool.query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING *',
      [name, email, hashedPassword]
    );
    return User.fromRow(result.rows[0]);
  }

  async updateLastLogin(id: number): Promise<void> {
    const pool = getPool();
    await pool.query('UPDATE users SET last_login = NOW() WHERE id = $1', [id]);
  }

  async getRole(id: number): Promise<string> {
    const pool = getPool();
    const res = await pool.query('SELECT role FROM users WHERE id = $1', [id]);
    return res.rows?.[0]?.role || 'user';
  }

  // ... more methods
}
```

### 6.3 Use Case — Login

```typescript
// usecases/auth/LoginUseCase.ts
import { IUserRepository } from '@/domain/interfaces/IUserRepository';
import { IAuthService } from '@/domain/interfaces/IAuthService';

export class LoginUseCase {
  constructor(
    private userRepo: IUserRepository,
    private authService: IAuthService,
  ) {}

  async execute(email: string, password: string) {
    const user = await this.userRepo.findByEmail(email);
    if (!user) throw new Error('INVALID_CREDENTIALS');

    const isMatch = await this.authService.comparePassword(password, user.passwordHash);
    if (!isMatch) throw new Error('INVALID_CREDENTIALS');

    if (user.disabled) throw new Error('ACCOUNT_DISABLED');
    if (!user.approved) throw new Error('ACCOUNT_NOT_APPROVED');

    await this.userRepo.updateLastLogin(user.id);

    const token = await this.authService.generateToken({
      userId: user.id,
      role: user.role,
    });

    return { user: user.toPublic(), token };
  }
}
```

### 6.4 Thin API Route (after refactoring)

**Before** (85 lines with DB pool, SQL queries, token creation):
```typescript
// app/api/auth/login/route.ts — CURRENT (85 lines)
import { Pool } from 'pg';
const pool = new Pool({ ... });  // 10 lines of config
export async function POST(request: NextRequest) {
  // 60+ lines of mixed concerns
}
```

**After** (~20 lines):
```typescript
// app/api/auth/login/route.ts — CLEAN
import { NextRequest, NextResponse } from 'next/server';
import { getContainer } from '@/infrastructure/di/container';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { message: 'กรุณากรอกอีเมลและรหัสผ่าน' },
        { status: 400 }
      );
    }

    const { loginUseCase } = getContainer();
    const result = await loginUseCase.execute(email, password);

    return NextResponse.json({
      message: 'เข้าสู่ระบบสำเร็จ',
      user: result.user,
      token: result.token,
    });
  } catch (error: any) {
    if (error.message === 'INVALID_CREDENTIALS') {
      return NextResponse.json({ message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' }, { status: 401 });
    }
    if (error.message === 'ACCOUNT_DISABLED') {
      return NextResponse.json({ message: 'บัญชีถูกระงับ' }, { status: 403 });
    }
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
```

### 6.5 Consolidated Admin Guard

**Before** (7 copies):
```typescript
// Duplicated in every admin route.ts
async function ensureAdmin(userId: number) {
  const res = await pool.query('SELECT role FROM users WHERE id = $1', [userId]);
  const role = res.rows?.[0]?.role || 'user';
  if (role !== 'admin') throw new Error('FORBIDDEN');
}
```

**After** — single middleware:
```typescript
// infrastructure/auth/adminGuard.ts
import { IUserRepository } from '@/domain/interfaces/IUserRepository';

export function createAdminGuard(userRepo: IUserRepository) {
  return async (userId: number): Promise<void> => {
    const role = await userRepo.getRole(userId);
    if (role !== 'admin') throw new Error('FORBIDDEN');
  };
}
```

Or as a composable middleware:
```typescript
// app/utils/withAdmin.ts
import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from './middleware';
import { getContainer } from '@/infrastructure/di/container';

export function withAdmin(handler: (req: NextRequest, user: any) => Promise<NextResponse>) {
  return withAuth(async (req, user) => {
    const { userRepo } = getContainer();
    const role = await userRepo.getRole(user.id);
    if (role !== 'admin') {
      return NextResponse.json({ message: 'ไม่มีสิทธิ์เข้าถึง' }, { status: 403 });
    }
    return handler(req, user);
  });
}
```

### 6.6 Domain Entity Example

```typescript
// domain/entities/User.ts
export class User {
  constructor(
    public readonly id: number,
    public readonly name: string,
    public readonly email: string,
    public readonly role: string,
    public readonly approved: boolean,
    public readonly disabled: boolean,
    public readonly passwordHash?: string,
  ) {}

  get isAdmin(): boolean {
    return this.role === 'admin';
  }

  get isActive(): boolean {
    return this.approved && !this.disabled;
  }

  get activationStatus(): string {
    return this.isActive ? 'Active' : 'Inactive';
  }

  toPublic() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      role: this.role,
      approved: this.approved,
      disabled: this.disabled,
      activationStatus: this.activationStatus,
    };
  }

  static fromRow(row: any): User {
    return new User(
      row.id,
      row.name,
      row.email,
      row.role || 'user',
      !!row.approved,
      !!row.disabled,
      row.password,
    );
  }
}
```

---

## 7. Component Decomposition Strategy

### 7.1 ChatInterface.tsx Breakdown

Split the 2,172-line god component into focused modules:

```
ChatInterface.tsx (2172 lines)
       │
       ├──► hooks/useAIToolRouter.ts        ← aiDetectTool, aiPlanAdminApiCalls
       ├──► hooks/useAIStreaming.ts          ← SSE streaming to Gemini
       ├──► hooks/useAPIPlanner.ts           ← runPlannedAdminApis, context building
       ├──► hooks/useFileSelector.ts         ← searchRelevantFiles
       ├──► hooks/usePostProcessing.ts       ← sanitizeTail, extractFollowUps, etc.
       ├──► hooks/useChatSession.ts          ← session CRUD (extend existing useChatHistory)
       │
       └──► ChatInterface.tsx (~200 lines)   ← Orchestrator only: wires hooks + renders
```

### 7.2 Hook Extraction Pattern

```typescript
// hooks/useAIToolRouter.ts
export function useAIToolRouter(apiKey: string) {
  const detectTool = useCallback(async (text: string) => {
    // Gemini Flash call to classify intent
    // Returns: "เขียนแผนงาน" | "สร้างกราฟ" | null
  }, [apiKey]);

  const planAPICalls = useCallback(async (text: string) => {
    // Gemini Flash call to decide which admin APIs to call
    // Returns: [{endpoint, payload}, ...]
  }, [apiKey]);

  return { detectTool, planAPICalls };
}
```

### 7.3 ProjectPlan.tsx (1,309 lines)

```
ProjectPlan.tsx (1309 lines)
       │
       ├──► hooks/usePlanExport.ts           ← DOCX generation logic
       ├──► components/PlanContent.tsx        ← Plan display/editing
       ├──► components/PlanToolbar.tsx        ← Export buttons, actions
       └──► utils/docxBuilder.ts             ← Thai Government DOCX template
```

### 7.4 ChatInputArea.tsx (802 lines)

```
ChatInputArea.tsx (802 lines)
       │
       ├──► hooks/useFileAttachment.ts       ← File drag-drop, preview
       ├──► hooks/useVoiceRecording.ts       ← Voice input logic
       ├──► components/ToolMenu.tsx           ← Tool selection dropdown
       └──► ChatInputArea.tsx (~200 lines)    ← Input box + send button
```

---

## 8. Migration Strategy

### Phase 0: Foundation (1 day, zero risk)

Create the new directories and the shared database pool. **No existing code changes.**

```
1. Create infrastructure/database/pool.ts (shared Pool singleton)
2. Create domain/entities/ with User.ts, ChatSession.ts, ChatMessage.ts
3. Create domain/interfaces/ with IUserRepository.ts
```

### Phase 1: Eliminate Duplicates (2-3 days)

Replace all 15 `new Pool(...)` instances with the shared pool import. **Safest refactor — pure deduplication.**

```
1. Replace pool creation in all route files with:
   import { getPool } from '@/infrastructure/database/pool';
   const pool = getPool();

2. Extract ensureAdmin into app/utils/withAdmin.ts
3. Update all admin routes to use withAdmin
```

### Phase 2: Extract Repositories (3-5 days)

Move SQL queries from routes into repository classes. **Routes become thinner.**

```
1. Create PgUserRepository → move user queries from auth/login, auth/register, admin/users
2. Create PgChatRepository → move session/message queries from chat/sessions
3. Create PgFileRepository → move file metadata queries from files/route.ts
4. Create PgDomainRepository → move AI-SQL queries from admin/diabetes, accident, mental
```

### Phase 3: Extract Use Cases (3-5 days)

Create use case classes that orchestrate repositories. **Routes become 20-line wrappers.**

```
1. LoginUseCase, RegisterUseCase
2. CreateSessionUseCase, SendMessageUseCase
3. UploadFileUseCase, ExtractAPAUseCase
4. QueryDomainDataUseCase (shared by diabetes, accident, mental)
```

### Phase 4: Decompose Components (5-7 days)

Break up god components into hooks and sub-components.

```
1. Extract hooks from ChatInterface.tsx
2. Extract hooks from ProjectPlan.tsx
3. Extract hooks from ChatInputArea.tsx
4. Wire hooks back into slim orchestrator components
```

### Phase 5: DI Container (1-2 days)

Wire everything together with a simple factory-based DI container.

```
1. Create infrastructure/di/container.ts
2. Register all repository/service implementations
3. Update routes to use getContainer()
```

### Summary Timeline

| Phase | Effort | Risk | Lines Eliminated |
|---|---|---|---|
| Phase 0: Foundation | 1 day | None | 0 (additive) |
| Phase 1: Dedup | 2-3 days | Very Low | ~250 lines |
| Phase 2: Repositories | 3-5 days | Low | ~500 lines from routes |
| Phase 3: Use Cases | 3-5 days | Medium | ~300 lines from routes |
| Phase 4: Components | 5-7 days | Medium | 0 (restructure) |
| Phase 5: DI | 1-2 days | Low | 0 (wiring) |
| **Total** | **~2-3 weeks** | | **~1,050 lines removed** |

---

## 9. Dependency Injection in Next.js

Next.js App Router doesn't have built-in DI. Use a simple **factory container** pattern:

```typescript
// infrastructure/di/container.ts
import { PgUserRepository } from '../database/PgUserRepository';
import { PgChatRepository } from '../database/PgChatRepository';
import { PgFileRepository } from '../database/PgFileRepository';
import { MinioStorageService } from '../storage/MinioStorageService';
import { GeminiAIService } from '../ai/GeminiAIService';
import { LoginUseCase } from '@/usecases/auth/LoginUseCase';
import { RegisterUseCase } from '@/usecases/auth/RegisterUseCase';
import { CreateSessionUseCase } from '@/usecases/chat/CreateSessionUseCase';
// ... more imports

interface Container {
  // Repositories
  userRepo: PgUserRepository;
  chatRepo: PgChatRepository;
  fileRepo: PgFileRepository;
  // Services
  storageService: MinioStorageService;
  aiService: GeminiAIService;
  // Use Cases
  loginUseCase: LoginUseCase;
  registerUseCase: RegisterUseCase;
  createSessionUseCase: CreateSessionUseCase;
  // ... more
}

let container: Container | null = null;

export function getContainer(): Container {
  if (!container) {
    // Repositories
    const userRepo = new PgUserRepository();
    const chatRepo = new PgChatRepository();
    const fileRepo = new PgFileRepository();

    // Services
    const storageService = new MinioStorageService();
    const aiService = new GeminiAIService();

    // Use Cases (inject dependencies)
    const loginUseCase = new LoginUseCase(userRepo, authService);
    const registerUseCase = new RegisterUseCase(userRepo, authService);
    const createSessionUseCase = new CreateSessionUseCase(chatRepo);

    container = {
      userRepo, chatRepo, fileRepo,
      storageService, aiService,
      loginUseCase, registerUseCase, createSessionUseCase,
    };
  }
  return container;
}
```

### Why a factory and not a DI framework?

- **Simplicity** — No extra dependencies (tsyringe, inversify, etc.)
- **Next.js compatible** — Works with serverless route handlers
- **Type-safe** — Full TypeScript inference
- **Testable** — Override individual dependencies in tests:

```typescript
// __tests__/login.test.ts
const mockUserRepo = { findByEmail: jest.fn(), ... };
const useCase = new LoginUseCase(mockUserRepo, mockAuthService);
```

---

## 10. Testing Strategy per Layer

| Layer | Test Type | Tools | What to Test |
|---|---|---|---|
| **Domain** | Unit tests | Jest | Entity methods, value objects, validation |
| **Use Cases** | Unit tests | Jest + mocks | Business logic with mocked repositories |
| **Infrastructure** | Integration tests | Jest + test DB | SQL queries against real PostgreSQL |
| **Presentation** | E2E / API tests | Playwright / supertest | HTTP request/response, auth flows |
| **Components** | Component tests | React Testing Library | UI rendering, user interactions |

### Example: Testing LoginUseCase (no DB needed)

```typescript
describe('LoginUseCase', () => {
  it('should return user and token on valid credentials', async () => {
    const mockUser = new User(1, 'Test', 'test@test.com', 'user', true, false, 'hashedPwd');
    const mockUserRepo = { findByEmail: jest.fn().mockResolvedValue(mockUser) };
    const mockAuth = {
      comparePassword: jest.fn().mockResolvedValue(true),
      generateToken: jest.fn().mockResolvedValue('jwt-token'),
    };

    const useCase = new LoginUseCase(mockUserRepo as any, mockAuth as any);
    const result = await useCase.execute('test@test.com', 'password123');

    expect(result.user.email).toBe('test@test.com');
    expect(result.token).toBe('jwt-token');
    expect(mockUserRepo.findByEmail).toHaveBeenCalledWith('test@test.com');
  });

  it('should throw on invalid credentials', async () => {
    const mockUserRepo = { findByEmail: jest.fn().mockResolvedValue(null) };
    const mockAuth = { comparePassword: jest.fn() };

    const useCase = new LoginUseCase(mockUserRepo as any, mockAuth as any);
    await expect(useCase.execute('bad@test.com', 'wrong'))
      .rejects.toThrow('INVALID_CREDENTIALS');
  });

  it('should throw on disabled account', async () => {
    const disabledUser = new User(1, 'Test', 'test@test.com', 'user', true, true, 'hash');
    const mockUserRepo = { findByEmail: jest.fn().mockResolvedValue(disabledUser) };
    const mockAuth = { comparePassword: jest.fn().mockResolvedValue(true) };

    const useCase = new LoginUseCase(mockUserRepo as any, mockAuth as any);
    await expect(useCase.execute('test@test.com', 'password'))
      .rejects.toThrow('ACCOUNT_DISABLED');
  });
});
```

---

## Architecture Decision Records

### ADR-1: Factory DI over Framework DI

**Decision:** Use a hand-rolled factory container instead of inversify/tsyringe.
**Reason:** Next.js serverless functions don't support decorators well. A factory is simpler and equally effective for this project size.

### ADR-2: Keep Next.js App Router as Presentation Layer

**Decision:** Don't replace Next.js routing. Keep `app/api/` as thin route handlers.
**Reason:** The team already knows Next.js. Clean Architecture doesn't require changing the framework — just organizing code within it.

### ADR-3: Domain Layer in TypeScript Classes, Not Prisma/ORM

**Decision:** Use plain TypeScript classes for entities, with manual SQL in repositories.
**Reason:** The project already uses raw `pg` queries. Adding an ORM is a separate decision. Clean Architecture works with either approach.

### ADR-4: Incremental Migration

**Decision:** Migrate phase-by-phase, not big-bang rewrite.
**Reason:** The application is in production. Each phase must be deployable and backward-compatible.
