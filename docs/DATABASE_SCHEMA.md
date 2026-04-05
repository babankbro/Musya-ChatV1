# Database Schema — ER Diagram & Table Details

Complete PostgreSQL database documentation for Chat-AIO, including entity-relationship diagram, table definitions, indexes, triggers, and migration history.

---

## 1. ER Diagram

```
┌──────────────────────────┐
│         users             │
├──────────────────────────┤
│ PK  id          SERIAL   │
│     name        VARCHAR   │
│ UQ  email       VARCHAR   │
│     password    VARCHAR   │
│     role        VARCHAR   │◄─── CHECK ('admin','user')
│     approved    BOOLEAN   │
│     disabled    BOOLEAN   │
│     created_at  TIMESTAMP │
│     last_login  TIMESTAMP │
│     updated_at  TIMESTAMP │
└──────────┬───────────────┘
           │
           │ 1:N
           │
           ├──────────────────────────────────┐
           │                                  │
           ▼                                  ▼
┌──────────────────────────┐    ┌────────────────────────────┐
│     chat_sessions         │    │     planning_history        │
├──────────────────────────┤    ├────────────────────────────┤
│ PK  id          VARCHAR   │    │ PK  id          SERIAL      │
│ FK  user_id     INTEGER ──│──► │ FK  session_id  VARCHAR ────│──►chat_sessions.id
│     title       VARCHAR   │    │ FK  user_id     INTEGER ────│──►users.id
│     created_at  TIMESTAMP │    │     selected_tool VARCHAR   │
│     updated_at  TIMESTAMP │    │     query        TEXT        │
└──────────┬───────────────┘    │     files        JSONB       │
           │                     │     response     TEXT        │
           │ 1:N                 │     status       VARCHAR     │
           │                     │     duration_ms  INTEGER     │
           ▼                     │     created_at   TIMESTAMP   │
┌──────────────────────────┐    └────────────────────────────┘
│     chat_messages         │
├──────────────────────────┤
│ PK  id          SERIAL   │
│ FK  session_id  VARCHAR ──│──► chat_sessions.id (CASCADE)
│     role        VARCHAR   │◄─── CHECK ('user','assistant','system')
│     content     TEXT      │
│     images      JSONB     │
│     charts      JSONB     │
│     tables      JSONB     │
│     code_blocks JSONB     │
│     plan_content TEXT     │
│     created_at  TIMESTAMP │
└──────────────────────────┘


┌──────────────────────────────┐    ┌───────────────────────────────┐
│     file_apa_metadata         │    │     accident                   │
├──────────────────────────────┤    ├───────────────────────────────┤
│ PK  id          SERIAL       │    │ PK  id         SERIAL         │
│     file_name   VARCHAR      │    │     ปีที่เกิดเหตุ  INTEGER     │
│     file_path   VARCHAR      │    │     วันที่เกิดเหตุ VARCHAR     │
│     mime_type   VARCHAR      │    │     เวลา        VARCHAR        │
│     size_bytes  BIGINT       │    │     วันที่รายงาน VARCHAR       │
│     apa_json    JSONB        │    │     เวลาที่รายงาน VARCHAR      │
│     created_at  TIMESTAMP    │    │     "ACC_CODE"  BIGINT         │
│     updated_at  TIMESTAMP    │    │     หน่วยงาน    VARCHAR        │
│                              │    │     สายทางหน่วยงาน VARCHAR    │
│  UQ (file_name, file_path)   │    │     รหัสสายทาง  VARCHAR        │
└──────────────────────────────┘    │     สายทาง      TEXT           │
                                    │     "KM"        DOUBLE PREC    │
                                    │     จังหวัด      TEXT           │
┌──────────────────────────────┐    │     รถคันที่1    TEXT           │
│     diabetes                  │    │     บริเวณที่เกิดเหตุ TEXT     │
├──────────────────────────────┤    │     มูลเหตุสันนิษฐาน TEXT     │
│     a_name      TEXT         │    │     ลักษณะการเกิดเหตุ TEXT     │
│     target      INTEGER      │    │     สภาพอากาศ   TEXT           │
│     result      INTEGER      │    │     ...more columns            │
│     "F3"        DOUBLE PREC  │    └───────────────────────────────┘
│     result1     INTEGER      │
│     result2     INTEGER      │    ┌───────────────────────────────┐
│     ...                      │    │     bipola (mental health)     │
│     result12    INTEGER      │    ├───────────────────────────────┤
└──────────────────────────────┘    │     (dynamic schema)           │
                                    │     Detected at runtime via     │
                                    │     information_schema          │
                                    └───────────────────────────────┘
```

---

## 2. Core Tables

### 2.1 `users`

| Column | Type | Nullable | Default | Description |
|---|---|---|---|---|
| `id` | SERIAL | NOT NULL | auto-increment | Primary key |
| `name` | VARCHAR(255) | NOT NULL | — | Display name |
| `email` | VARCHAR(255) | NOT NULL | — | Login email (unique) |
| `password` | VARCHAR(255) | NOT NULL | — | Password (⚠️ stored as plaintext) |
| `role` | VARCHAR(20) | NOT NULL | `'user'` | User role: `'admin'` or `'user'` |
| `approved` | BOOLEAN | NOT NULL | `FALSE` | Account approved by admin |
| `disabled` | BOOLEAN | NOT NULL | `FALSE` | Account disabled by admin |
| `created_at` | TIMESTAMP | NOT NULL | `NOW()` | Registration timestamp |
| `last_login` | TIMESTAMP | YES | `NULL` | Last login timestamp |
| `updated_at` | TIMESTAMP | NOT NULL | `NOW()` | Auto-updated on change |

**Constraints:**
- `PRIMARY KEY (id)`
- `UNIQUE (email)`
- `CHECK (role IN ('admin', 'user'))`

**Indexes:**
- `idx_users_email` — B-tree on `email`
- `idx_users_approved` — B-tree on `approved`
- `idx_users_disabled` — B-tree on `disabled`

**Triggers:**
- `update_users_updated_at` — Auto-set `updated_at = NOW()` on UPDATE

---

### 2.2 `chat_sessions`

| Column | Type | Nullable | Default | Description |
|---|---|---|---|---|
| `id` | VARCHAR(255) | NOT NULL | — | Session ID (client-generated UUID-like) |
| `user_id` | INTEGER | NOT NULL | — | FK → `users.id` |
| `title` | VARCHAR(500) | NOT NULL | `'แชทใหม่'` | Session title |
| `created_at` | TIMESTAMP | NOT NULL | `NOW()` | Creation timestamp |
| `updated_at` | TIMESTAMP | NOT NULL | `NOW()` | Last activity timestamp |

**Constraints:**
- `PRIMARY KEY (id)`
- `FOREIGN KEY (user_id) REFERENCES users(id)`

**Indexes:**
- `idx_chat_sessions_user_id` — B-tree on `user_id`
- `idx_chat_sessions_updated_at` — B-tree on `updated_at`

**Triggers:**
- `update_chat_sessions_updated_at` — Auto-set `updated_at = NOW()` on UPDATE

---

### 2.3 `chat_messages`

| Column | Type | Nullable | Default | Description |
|---|---|---|---|---|
| `id` | SERIAL | NOT NULL | auto-increment | Primary key |
| `session_id` | VARCHAR(255) | NOT NULL | — | FK → `chat_sessions.id` |
| `role` | VARCHAR(20) | NOT NULL | — | `'user'`, `'assistant'`, or `'system'` |
| `content` | TEXT | NOT NULL | `''` | Message text content |
| `images` | JSONB | YES | `NULL` | Array of image URLs |
| `charts` | JSONB | YES | `NULL` | Array of chart configuration objects |
| `tables` | JSONB | YES | `NULL` | Array of table data objects |
| `code_blocks` | JSONB | YES | `NULL` | Array of `{code, language}` objects |
| `plan_content` | TEXT | YES | `NULL` | Project plan markdown content |
| `created_at` | TIMESTAMP | NOT NULL | `NOW()` | Message timestamp |

**Constraints:**
- `PRIMARY KEY (id)`
- `FOREIGN KEY (session_id) REFERENCES chat_sessions(id) ON DELETE CASCADE`
- `CHECK (role IN ('user', 'assistant', 'system'))`

**Indexes:**
- `idx_chat_messages_session_id` — B-tree on `session_id`
- `idx_chat_messages_content_gin` — GIN on `content` (full-text search via `gin_trgm_ops`)

---

### 2.4 `planning_history`

| Column | Type | Nullable | Default | Description |
|---|---|---|---|---|
| `id` | SERIAL | NOT NULL | auto-increment | Primary key |
| `session_id` | VARCHAR(255) | YES | `NULL` | FK → `chat_sessions.id` |
| `user_id` | INTEGER | YES | `NULL` | FK → `users.id` |
| `selected_tool` | VARCHAR(100) | YES | `NULL` | AI tool used (e.g., 'เขียนแผนงาน') |
| `query` | TEXT | YES | `NULL` | User's original query |
| `files` | JSONB | YES | `NULL` | Files involved in the query |
| `response` | TEXT | YES | `NULL` | AI response text |
| `status` | VARCHAR(50) | YES | `'completed'` | Completion status |
| `duration_ms` | INTEGER | YES | `NULL` | Processing time in milliseconds |
| `created_at` | TIMESTAMP | NOT NULL | `NOW()` | Record timestamp |

**Constraints:**
- `PRIMARY KEY (id)`
- `FOREIGN KEY (session_id) REFERENCES chat_sessions(id) ON DELETE SET NULL`
- `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL`

**Indexes:**
- `idx_planning_history_session_id` — B-tree on `session_id`
- `idx_planning_history_user_id` — B-tree on `user_id`
- `idx_planning_history_created_at` — B-tree on `created_at`

---

### 2.5 `file_apa_metadata`

| Column | Type | Nullable | Default | Description |
|---|---|---|---|---|
| `id` | SERIAL | NOT NULL | auto-increment | Primary key |
| `file_name` | VARCHAR(500) | NOT NULL | — | Original file name |
| `file_path` | VARCHAR(1000) | NOT NULL | `'/'` | MinIO path |
| `mime_type` | VARCHAR(100) | YES | `NULL` | File MIME type |
| `size_bytes` | BIGINT | YES | `NULL` | File size in bytes |
| `apa_json` | JSONB | NOT NULL | — | APA metadata JSON (see structure below) |
| `created_at` | TIMESTAMP | NOT NULL | `NOW()` | First extraction time |
| `updated_at` | TIMESTAMP | NOT NULL | `NOW()` | Last extraction time |

**Constraints:**
- `PRIMARY KEY (id)`
- `UNIQUE (file_name, file_path)`

**APA JSON Structure:**
```json
{
  "abstract": "string or null",
  "keywords": {
    "thai": ["string"],
    "english": ["string"]
  },
  "references": ["string"],
  "projectInfo": {
    "titleThai": "string or null",
    "titleEnglish": "string or null",
    "proposalCode": "string or null",
    "budgetYear": "string or null",
    "university": "string or null",
    "projectCode": "string or null",
    "totalBudget": "string or null",
    "otherInfo": "string or null"
  },
  "researchers": [
    {
      "name": "string",
      "role": "string",
      "affiliation": "string"
    }
  ],
  "documentType": "string",
  "additionalInfo": "string or null"
}
```

---

## 3. Domain Data Tables

### 3.1 `accident`

Road accident statistics table. Columns use Thai names (require double-quoting in SQL).

| Column | Type | Description |
|---|---|---|
| `id` | SERIAL (PK) | Auto-increment ID |
| `ปีที่เกิดเหตุ` | INTEGER | Year of accident |
| `วันที่เกิดเหตุ` | VARCHAR | Date of accident |
| `เวลา` | VARCHAR | Time of accident |
| `วันที่รายงาน` | VARCHAR | Report date |
| `เวลาที่รายงาน` | VARCHAR | Report time |
| `"ACC_CODE"` | BIGINT | Reference code (double-quoted) |
| `หน่วยงาน` | VARCHAR | Agency |
| `สายทางหน่วยงาน` | VARCHAR | Road type |
| `รหัสสายทาง` | VARCHAR | Road code |
| `สายทาง` | TEXT | Road name |
| `"KM"` | DOUBLE PRECISION | Kilometer marker (double-quoted) |
| `จังหวัด` | TEXT | Province |
| `รถคันที่1` | TEXT | Vehicle type 1 |
| `บริเวณที่เกิดเหตุ` | TEXT | Accident area |
| `มูลเหตุสันนิษฐาน` | TEXT | Suspected cause |
| `ลักษณะการเกิดเหตุ` | TEXT | Accident type |
| `สภาพอากาศ` | TEXT | Weather conditions |
| *(additional columns)* | — | Deaths, injuries, etc. |

---

### 3.2 `diabetes`

Diabetes care performance by area, with monthly breakdown.

| Column | Type | Description |
|---|---|---|
| `a_name` | TEXT | Area/agency name |
| `target` | INTEGER | Target patient count |
| `result` | INTEGER | Total actual result |
| `"F3"` | DOUBLE PRECISION | Percentage (result/target) |
| `result1` | INTEGER | October result |
| `result2` | INTEGER | November result |
| `result3` | INTEGER | December result |
| `result4` | INTEGER | January result |
| `result5` | INTEGER | February result |
| `result6` | INTEGER | March result |
| `result7` | INTEGER | April result |
| `result8` | INTEGER | May result |
| `result9` | INTEGER | June result |
| `result10` | INTEGER | July result |
| `result11` | INTEGER | August result |
| `result12` | INTEGER | September result |

---

### 3.3 `bipola` (and other mental health tables)

Dynamic schema — detected at runtime via `information_schema.columns`. The mental health API route introspects table structure before generating SQL.

---

### 3.4 CSV-Imported Tables

Tables created dynamically by the CSV import feature (`/api/admin/csv-import`). Schema is auto-generated from CSV headers and data types.

---

## 4. Trigger Functions

### `update_updated_at_column()`

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';
```

Applied to:
- `users` → `update_users_updated_at`
- `chat_sessions` → `update_chat_sessions_updated_at`

---

## 5. Migration History

| File | Description | Key Changes |
|---|---|---|
| `schema.sql` | Initial schema | `users`, `chat_sessions`, `chat_messages` tables |
| `complete_schema.sql` | Full reference schema | All tables with comments, examples, cleanup queries |
| `migration_add_role.sql` | Add role system | `ALTER TABLE users ADD COLUMN role VARCHAR(20) DEFAULT 'user'` with CHECK constraint |
| `migration_user_status.sql` | Add approval system | `ALTER TABLE users ADD COLUMN approved BOOLEAN DEFAULT FALSE`, `ADD COLUMN disabled BOOLEAN DEFAULT FALSE` |
| `migration_planning_history.sql` | Add planning tracking | `CREATE TABLE planning_history` with FKs to sessions and users |
| `migration_file_apa.sql` | Add file metadata | `CREATE TABLE file_apa_metadata` with JSONB APA storage |

### Migration Pattern

All migrations use `IF NOT EXISTS` / `IF NOT EXISTS` guards for idempotency:

```sql
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'users' AND column_name = 'role'
    ) THEN
        ALTER TABLE users ADD COLUMN role VARCHAR(20) DEFAULT 'user';
    END IF;
END $$;
```

**Note:** No migration tool (Prisma, Drizzle, Flyway) is used. Migrations are applied manually or via Docker's `initdb.d` mount.

---

## 6. Connection Configuration

Every API route file creates its own `pg.Pool`:

```typescript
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

This configuration is **duplicated in 15 route files**. Should be a shared singleton in `lib/db.ts`.

---

## 7. Docker Database Init

In `docker-compose.yml`, the `./database` folder is mounted to `/docker-entrypoint-initdb.d/`:

```yaml
postgres:
  image: postgres:16
  volumes:
    - pgdata:/var/lib/postgresql/data
    - ./database:/docker-entrypoint-initdb.d
```

PostgreSQL automatically executes all `.sql` files in `/docker-entrypoint-initdb.d/` on first container creation (alphabetical order). This initializes the full schema including all migrations.
