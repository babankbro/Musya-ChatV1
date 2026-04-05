# API Routes — Complete Endpoint Reference

Full reference for all 18 API route files exposing 30+ HTTP endpoints in the Chat-AIO application.

---

## Quick Reference Table

| # | Method | Path | Auth | Admin | Purpose |
|---|---|---|---|---|---|
| 1 | POST | `/api/auth/login` | — | — | User login |
| 2 | POST | `/api/auth/register` | — | — | User registration |
| 3 | POST | `/api/auth/logout` | — | — | User logout |
| 4 | GET | `/api/user/profile` | ✅ | — | Get user profile |
| 5 | PUT | `/api/user/profile` | ✅ | — | Update user profile |
| 6 | GET | `/api/chat/sessions` | ✅ | — | List chat sessions |
| 7 | POST | `/api/chat/sessions` | ✅ | — | Create/update session + messages |
| 8 | DELETE | `/api/chat/sessions` | ✅ | — | Delete session(s) |
| 9 | GET | `/api/files` | — | — | List files in MinIO |
| 10 | POST | `/api/files` | — | — | Upload file + APA extraction |
| 11 | DELETE | `/api/files` | — | — | Delete file from MinIO |
| 12 | GET | `/api/files/apa` | — | — | Get APA metadata (all or by name) |
| 13 | POST | `/api/files/apa` | — | — | Regenerate APA metadata |
| 14 | GET | `/api/files/download` | — | — | Download file (attachment) |
| 15 | GET | `/api/files/view` | — | — | View file (inline) |
| 16 | POST | `/api/folders` | — | — | Create folder in MinIO |
| 17 | DELETE | `/api/folders` | — | — | Delete folder from MinIO |
| 18 | GET | `/api/admin/users` | ✅ | ✅ | List users (paginated) |
| 19 | POST | `/api/admin/users` | ✅ | ✅ | Create user |
| 20 | POST | `/api/admin/accident` | ✅ | ✅ | AI accident data query |
| 21 | POST | `/api/admin/diabetes` | ✅ | ✅ | AI diabetes data query |
| 22 | GET | `/api/admin/mental` | — | — | List DB tables + schemas |
| 23 | POST | `/api/admin/mental` | — | — | AI mental health data query |
| 24 | POST | `/api/admin/chatweather` | ✅ | ✅ | Weather forecast + AI summary |
| 25 | POST | `/api/admin/thaijo` | — | — | ThaiJO academic search proxy |
| 26 | POST | `/api/admin/csv-import` | ✅ | ✅ | Import CSV/Excel to PostgreSQL |
| 27 | GET | `/api/admin/db-table` | ✅ | ✅ | List tables or read table data |
| 28 | POST | `/api/admin/db-table` | ✅ | ✅ | Insert row |
| 29 | PUT | `/api/admin/db-table` | ✅ | ✅ | Update row |
| 30 | DELETE | `/api/admin/db-table` | ✅ | ✅ | Delete row(s) |
| 31 | GET | `/api/weather` | — | — | Weather forecast (Thai provinces) |
| 32 | POST | `/api/planning/history` | — | — | Save planning history |
| 33 | GET | `/api/test-apa` | — | — | Test APA extraction |

---

## Detailed Endpoint Specifications

### 1. Authentication

#### `POST /api/auth/login`

| Field | Detail |
|---|---|
| **File** | `app/api/auth/login/route.ts` |
| **Auth** | None |
| **Request Body** | `{email: string, password: string}` |
| **Success (200)** | `{user: {id, name, email, role}, token: string}` |
| **Error 401** | `{message: "อีเมลหรือรหัสผ่านไม่ถูกต้อง"}` |
| **Error 403** | `{message: "บัญชีถูกระงับ"}` or `{message: "บัญชียังไม่ได้รับการอนุมัติ"}` |
| **Notes** | Token = Base64(userId:timestamp). Updates `last_login`. Checks `approved` and `disabled` flags. |

#### `POST /api/auth/register`

| Field | Detail |
|---|---|
| **File** | `app/api/auth/register/route.ts` |
| **Auth** | None |
| **Request Body** | `{name: string, email: string, password: string}` |
| **Validation** | name required, email required, password ≥ 6 chars |
| **Success (201)** | `{user: {id, name, email, role: 'user'}, token: string}` |
| **Error 400** | `{message: "กรุณากรอกข้อมูลให้ครบ"}` |
| **Error 409** | `{message: "อีเมลนี้ถูกใช้งานแล้ว"}` |
| **Notes** | Default role = 'user'. Password stored as plaintext (⚠️). |

#### `POST /api/auth/logout`

| Field | Detail |
|---|---|
| **File** | `app/api/auth/logout/route.ts` |
| **Auth** | None |
| **Success (200)** | `{message: "Logged out"}` |
| **Notes** | Server-side no-op. Client clears localStorage. |

---

### 2. User Profile

#### `GET /api/user/profile`

| Field | Detail |
|---|---|
| **File** | `app/api/user/profile/route.ts` |
| **Auth** | `withAuth` (Bearer token) |
| **Success (200)** | `{user: {id, name, email, created_at, last_login, approved, disabled, activationStatus}}` |
| **activationStatus** | `'Active'` if approved && !disabled, else `'Inactive'` |
| **Notes** | Runtime column detection for `approved`/`disabled` via information_schema. |

#### `PUT /api/user/profile`

| Field | Detail |
|---|---|
| **File** | `app/api/user/profile/route.ts` |
| **Auth** | `withAuth` |
| **Request Body** | `{name?: string}` |
| **Success (200)** | `{user: {...updated fields}}` |

---

### 3. Chat Sessions

#### `GET /api/chat/sessions`

| Field | Detail |
|---|---|
| **File** | `app/api/chat/sessions/route.ts` |
| **Auth** | `withAuth` |
| **Query Params** | `userId` (required), `filter` ('today'/'week'/'month'), `search` (text) |
| **Success (200)** | `{sessions: [{id, title, preview, createdAt, updatedAt, messages: [...]}]}` |
| **Notes** | Messages include JSONB fields: images, charts, tables, code_blocks, plan_content. Search uses ILIKE on title and message content. |

#### `POST /api/chat/sessions`

| Field | Detail |
|---|---|
| **File** | `app/api/chat/sessions/route.ts` |
| **Auth** | `withAuth` |
| **Request Body** | `{sessionId: string, title: string, userId: number, messages: ChatMessage[]}` |
| **Success (200)** | `{session: {id, title, userId, createdAt}}` |
| **Notes** | UPSERT: creates or updates session. Inserts messages in batch. |

#### `DELETE /api/chat/sessions`

| Field | Detail |
|---|---|
| **File** | `app/api/chat/sessions/route.ts` |
| **Auth** | `withAuth` |
| **Query Params** | `id` (single session) or `userId` (delete all for user) |
| **Success (200)** | `{success: true, deleted: number}` |

---

### 4. Files & Folders

#### `GET /api/files`

| Field | Detail |
|---|---|
| **File** | `app/api/files/route.ts` |
| **Auth** | None |
| **Query Params** | `path` (folder path), `recursive` (boolean) |
| **Success (200)** | `{files: [{name, type: 'file'|'folder', size, path, modifiedDate}]}` |

#### `POST /api/files`

| Field | Detail |
|---|---|
| **File** | `app/api/files/route.ts` |
| **Auth** | None |
| **Request** | `FormData` with `file`, `path` (optional), `folder` (optional) |
| **Success (200)** | `{success: true, fileName, filePath, apaData: {...APA metadata}}` |
| **Process** | Upload → MinIO → Extract text (pdf-parse/mammoth) → Gemini AI → APA JSON → Store in DB |

#### `DELETE /api/files`

| Field | Detail |
|---|---|
| **File** | `app/api/files/route.ts` |
| **Auth** | None |
| **Query Params** | `path`, `name` |
| **Success (200)** | `{success: true}` |

#### `GET /api/files/apa`

| Field | Detail |
|---|---|
| **File** | `app/api/files/apa/route.ts` |
| **Auth** | None |
| **Query Params** | `name` (optional), `path` (optional). If none, returns all. |
| **Success (200)** | `{success: true, count: number, references: [{apa: {...}, meta: {file_name, file_path, mime_type, size_bytes, created_at}}]}` |

#### `POST /api/files/apa`

| Field | Detail |
|---|---|
| **File** | `app/api/files/apa/route.ts` |
| **Auth** | None |
| **Request Body** | `{fileName: string, filePath: string, forceRegenerate?: boolean}` |
| **Success (200)** | `{success: true, apa: {...APA metadata}}` |
| **Notes** | Downloads file from MinIO, extracts text, sends to Gemini for APA extraction. Stores/updates in `file_apa_metadata`. |

#### `GET /api/files/download`

| Field | Detail |
|---|---|
| **File** | `app/api/files/download/route.ts` |
| **Auth** | None |
| **Query Params** | `path`, `name` |
| **Response** | Binary file with `Content-Disposition: attachment` (RFC 5987 UTF-8) |

#### `GET /api/files/view`

| Field | Detail |
|---|---|
| **File** | `app/api/files/view/route.ts` |
| **Auth** | None |
| **Query Params** | `path`, `name` |
| **Response** | Binary file with `Content-Disposition: inline`, `Cache-Control: public, max-age=31536000` |

#### `POST /api/folders`

| Field | Detail |
|---|---|
| **File** | `app/api/folders/route.ts` |
| **Auth** | None |
| **Request Body** | `{path: string, name: string}` |
| **Success (200)** | `{success: true, name}` |
| **Notes** | Creates `.folder` marker object in MinIO. |

#### `DELETE /api/folders`

| Field | Detail |
|---|---|
| **File** | `app/api/folders/route.ts` |
| **Auth** | None |
| **Query Params** | `path`, `name` |
| **Success (200)** | `{success: true}` |
| **Notes** | Deletes all objects under the folder prefix. |

---

### 5. Admin — User Management

#### `GET /api/admin/users`

| Field | Detail |
|---|---|
| **File** | `app/api/admin/users/route.ts` |
| **Auth** | `withAuth` + `ensureAdmin` |
| **Query Params** | `approval` ('all'/'approved'/'pending'), `search`, `page` (default 1), `pageSize` (default 10, max 100) |
| **Success (200)** | `{users: [{id, name, email, role, approved, disabled, activationStatus, registeredAt, lastLoginAt}], total, page, pageSize}` |

#### `POST /api/admin/users`

| Field | Detail |
|---|---|
| **File** | `app/api/admin/users/route.ts` |
| **Auth** | `withAuth` + `ensureAdmin` |
| **Request Body** | `{name, email, password, role?: 'user', approved?: false, disabled?: false}` |
| **Success (201)** | `{user: {id, name, email, role, approved, disabled, created_at}}` |
| **Error 409** | `{message: "อีเมลนี้ถูกใช้งานแล้ว"}` |

---

### 6. Admin — Data Queries (AI-Powered)

#### `POST /api/admin/accident`

| Field | Detail |
|---|---|
| **File** | `app/api/admin/accident/route.ts` |
| **Auth** | `withAuth` + `ensureAdmin` |
| **Request Body** | `{message: string}` |
| **Success (200)** | `{sql: string, reply: string, total: number, rows: any[]}` |
| **AI Model** | `gemini-3-pro-preview` (env `GEMINI_MODEL`) |
| **Process** | User message → Gemini generates SQL (with hardcoded accident table schema) → Execute on PostgreSQL → Gemini summarizes results → Return |
| **⚠️ Security** | AI-generated SQL executed directly. |

#### `POST /api/admin/diabetes`

| Field | Detail |
|---|---|
| **File** | `app/api/admin/diabetes/route.ts` |
| **Auth** | `withAuth` + `ensureAdmin` |
| **Request Body** | `{message: string}` |
| **Success (200)** | `{sql: string, reply: string, chart?: {type, data, options}, total: number, rows: any[]}` |
| **AI Model** | `gemini-3-pro-preview` |
| **Process** | Same as accident but with diabetes schema. May return chart configuration. |

#### `GET /api/admin/mental`

| Field | Detail |
|---|---|
| **File** | `app/api/admin/mental/route.ts` |
| **Auth** | Token parsed manually (not `withAuth`) |
| **Success (200)** | `{tables: [{name, columns: [{column_name, data_type}], sampleData: any[]}]}` |
| **Notes** | Lists all public tables with schema info and sample rows. |

#### `POST /api/admin/mental`

| Field | Detail |
|---|---|
| **File** | `app/api/admin/mental/route.ts` |
| **Auth** | Token parsed manually |
| **Request Body** | `{message: string, tableName?: string}` |
| **Success (200)** | `{sql, reply, chart?, total, tableName, rows: any[]}` |
| **Notes** | Dynamic table schema detection. Default table: `bipola`. |

#### `POST /api/admin/chatweather`

| Field | Detail |
|---|---|
| **File** | `app/api/admin/chatweather/route.ts` |
| **Auth** | `withAuth` + `ensureAdmin` |
| **Request Body** | `{lat: number, lon: number, days: number}` |
| **Success (200)** | `{lat, lon, days, summary: string, table: [{date, tempMax, tempMin, weatherText}], reply: string}` |
| **Process** | Fetch Open-Meteo API → Convert to Thai weather text → Gemini AI summary |

---

### 7. Admin — Data Import & Management

#### `POST /api/admin/thaijo`

| Field | Detail |
|---|---|
| **File** | `app/api/admin/thaijo/route.ts` |
| **Auth** | None |
| **Request Body** | `{term: string, page?: number, size?: number, strict?: boolean, title?: boolean, author?: boolean, abstract?: boolean}` |
| **Success** | ThaiJO API response (passthrough) |
| **Timeout** | Dynamic: 30s + 10s per article, max 180s |
| **Error 503** | `{message: "ThaiJO API connection timeout"}` |

#### `POST /api/admin/csv-import`

| Field | Detail |
|---|---|
| **File** | `app/api/admin/csv-import/route.ts` |
| **Auth** | `withAuth` + `ensureAdmin` |
| **Request** | `FormData` with `file` (CSV), `tableName`, `mode` ('append'/'replace') |
| **Success (200)** | `{success: true, inserted: number, skipped: number, errors: string[]}` |
| **Features** | Auto-create table, type coercion (Excel serial dates, booleans, numbers), batch insert |

#### `GET /api/admin/db-table`

| Field | Detail |
|---|---|
| **File** | `app/api/admin/db-table/route.ts` |
| **Auth** | `withAuth` + `ensureAdmin` |
| **Query Params** | `table` (if absent, list all tables), `page`, `pageSize`, `search` |
| **Success (200)** | Without `table`: `{tables: string[]}`. With `table`: `{rows, columns: [{column_name, data_type, is_nullable}], total, page, pageSize}` |

#### `POST /api/admin/db-table`

| Field | Detail |
|---|---|
| **File** | `app/api/admin/db-table/route.ts` |
| **Auth** | `withAuth` + `ensureAdmin` |
| **Request Body** | `{table: string, row: Record<string, any>}` |
| **Success (201)** | `{success: true, row: {...inserted}}` |

#### `PUT /api/admin/db-table`

| Field | Detail |
|---|---|
| **File** | `app/api/admin/db-table/route.ts` |
| **Auth** | `withAuth` + `ensureAdmin` |
| **Request Body** | `{table: string, id: number, updates: Record<string, any>}` |
| **Success (200)** | `{success: true, row: {...updated}}` |

#### `DELETE /api/admin/db-table`

| Field | Detail |
|---|---|
| **File** | `app/api/admin/db-table/route.ts` |
| **Auth** | `withAuth` + `ensureAdmin` |
| **Request Body** | `{table: string, id: number}` or `{table: string, ids: number[]}` |
| **Success (200)** | `{success: true, deleted: number}` |

---

### 8. Weather & Planning

#### `GET /api/weather`

| Field | Detail |
|---|---|
| **File** | `app/api/weather/route.ts` |
| **Auth** | None |
| **Query Params** | `province`, `district`, `subdistrict`, `days` (1-14) |
| **Success (200)** | `{province, district, subdistrict, lat, lon, forecasts: [{date, temp_max, temp_min, weather_code, weather_text}]}` |
| **Notes** | Hardcoded Thai province data (4 provinces). Uses Open-Meteo free API. |

#### `POST /api/planning/history`

| Field | Detail |
|---|---|
| **File** | `app/api/planning/history/route.ts` |
| **Auth** | None |
| **Request Body** | `{session_id, user_id, selected_tool, query, files, response, status, duration_ms}` |
| **Success (200)** | `{success: true, id: number}` |
| **Notes** | Records AI planning actions for analytics. |

---

## Authentication Middleware Details

### `withAuth` Middleware

```
Request
  │
  ├─ Extract: Authorization header
  │  └─ "Bearer <Base64 token>"
  │
  ├─ Decode: Base64 → "userId:timestamp"
  │
  ├─ Parse: userId = parseInt(decoded.split(':')[0])
  │
  ├─ Validate: !isNaN(userId)
  │  ├─ ❌ → 401 Unauthorized
  │  └─ ✅ → Pass {id: userId} to handler
  │
  └─ Handler receives: (req: NextRequest, user: {id: number})
```

### `ensureAdmin` Check (per-route)

```
ensureAdmin(userId)
  │
  ├─ SELECT role FROM users WHERE id = $1
  │
  ├─ role !== 'admin'?
  │  ├─ ❌ → throw Error('FORBIDDEN') → 403
  │  └─ ✅ → continue
```

---

## Error Response Patterns

| HTTP Code | Meaning | When |
|---|---|---|
| 400 | Bad Request | Missing required fields |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | Non-admin accessing admin route |
| 404 | Not Found | User/session/file not found |
| 409 | Conflict | Duplicate email on registration |
| 500 | Server Error | Database or internal failures |
| 503 | Service Unavailable | ThaiJO API timeout |
