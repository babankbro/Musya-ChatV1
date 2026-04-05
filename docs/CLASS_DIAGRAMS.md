# Class Diagrams — Interfaces, Types & Exports per File

ASCII class/interface diagrams for every source file in the Chat-AIO project, grouped by module. Shows all TypeScript interfaces, types, exported functions/components, props, and inter-file dependency relationships.

---

## Table of Contents

1. [UI Components](#1-ui-components)
2. [Chat Message Components](#2-chat-message-components)
3. [Chat Input & Prompt Files](#3-chat-input--prompt-files)
4. [Admin Components](#4-admin-components)
5. [Admin Pages](#5-admin-pages)
6. [API Routes — Auth](#6-api-routes--auth)
7. [API Routes — Chat & User](#7-api-routes--chat--user)
8. [API Routes — Files & Folders](#8-api-routes--files--folders)
9. [API Routes — Admin](#9-api-routes--admin)
10. [API Routes — Weather & Planning](#10-api-routes--weather--planning)
11. [Hooks](#11-hooks)
12. [Utilities](#12-utilities)
13. [Library](#13-library)
14. [Dependency Graph](#14-dependency-graph)

---

## 1. UI Components

### `app/page.tsx`

```
┌───────────────────────────────────┐
│  page.tsx                         │
├───────────────────────────────────┤
│  const dynamic = 'force-dynamic'  │
├───────────────────────────────────┤
│  + default(): JSX.Element         │
│    └─ renders <HomeClient />      │
└───────────────────────────────────┘
     │ imports
     ▼
  HomeClient.tsx
```

### `app/HomeClient.tsx`

```
┌──────────────────────────────────────────────┐
│  HomeClient.tsx                    «client»   │
├──────────────────────────────────────────────┤
│  State:                                       │
│   - isSidebarExpanded: boolean                │
│   - selectedSessionId: string | null          │
├──────────────────────────────────────────────┤
│  + HomeClient(): JSX.Element                  │
│    ├─ toggleSidebar(): void                   │
│    ├─ handleSelectSession(id: string): void   │
│    └─ handleNewChat(): void                   │
└──────────────────────────────────────────────┘
     │ imports
     ├──▶ Sidebar
     ├──▶ ChatInterface
     └──▶ MobileHeader
```

### `app/layout.tsx`

```
┌───────────────────────────────────────────┐
│  layout.tsx                                │
├───────────────────────────────────────────┤
│  metadata: Metadata                        │
│   - title: "สสส. เพื่อนรักสุขภาพ"         │
│   - description: string                    │
├───────────────────────────────────────────┤
│  + RootLayout({children}): JSX.Element     │
│    ├─ <html lang="th">                     │
│    ├─ Roboto font (Google Fonts)           │
│    ├─ Chart.js CDN <script>                │
│    └─ Prism.js CDN <script>                │
└───────────────────────────────────────────┘
```

### `app/components/Sidebar.tsx`

```
┌──────────────────────────────────────────────────────────────┐
│  Sidebar.tsx                                      «client»    │
├──────────────────────────────────────────────────────────────┤
│  «interface» SidebarProps {                                   │
│    isExpanded: boolean                                        │
│    toggleSidebar: () => void                                  │
│    onSelectSession?: (sessionId: string) => void              │
│    onNewChat?: () => void                                     │
│  }                                                            │
├──────────────────────────────────────────────────────────────┤
│  State:                                                       │
│   - showLoginPopup: boolean                                   │
│   - isLoggedIn: boolean                                       │
│   - userName: string                                          │
│   - userEmail: string                                         │
│   - userRole: string                                          │
│   - searchQuery: string                                       │
├──────────────────────────────────────────────────────────────┤
│  + Sidebar(props: SidebarProps): JSX.Element                  │
│    ├─ handleLogout(): void                                    │
│    ├─ handleLoginSuccess(): void                              │
│    ├─ handleSessionClick(id: string): void                    │
│    └─ handleNewChat(): void                                   │
└──────────────────────────────────────────────────────────────┘
     │ imports
     ├──▶ useChatHistory (hook)
     ├──▶ LoginPopup (component)
     ├──▶ roleUtils (isAdmin, hasAdminAccess)
     └──▶ auth (isUserLoggedIn, getCurrentUser)
```

### `app/components/MobileHeader.tsx`

```
┌────────────────────────────────────────┐
│  MobileHeader.tsx           «client»    │
├────────────────────────────────────────┤
│  «interface» MobileHeaderProps {        │
│    toggleSidebar: () => void            │
│  }                                      │
├────────────────────────────────────────┤
│  + MobileHeader(props): JSX.Element     │
└────────────────────────────────────────┘
```

### `app/components/auth/LoginPopup.tsx`

```
┌──────────────────────────────────────────────────────────┐
│  LoginPopup.tsx                                «client»   │
├──────────────────────────────────────────────────────────┤
│  «interface» LoginPopupProps {                             │
│    isOpen: boolean                                        │
│    onClose: () => void                                    │
│    onLoginSuccess?: () => void                            │
│  }                                                        │
├──────────────────────────────────────────────────────────┤
│  State:                                                   │
│   - isLogin: boolean          (toggle login/register)     │
│   - email: string                                         │
│   - password: string                                      │
│   - name: string              (register only)             │
│   - showPassword: boolean                                 │
│   - error: string                                         │
│   - isLoading: boolean                                    │
├──────────────────────────────────────────────────────────┤
│  + LoginPopup(props): JSX.Element | null                  │
│    ├─ handleLogin(): Promise<void>                        │
│    ├─ handleRegister(): Promise<void>                     │
│    └─ handleSubmit(e): void                               │
└──────────────────────────────────────────────────────────┘
     │ imports
     └──▶ auth (getCurrentUser — via localStorage)
```

### `app/components/ui/Markdown.tsx`

```
┌───────────────────────────────────────────────────────┐
│  Markdown.tsx                              «client»    │
├───────────────────────────────────────────────────────┤
│  «interface» MarkdownProps {                           │
│    children: string                                    │
│    className?: string                                  │
│    charts?: any[]                                      │
│    tables?: any[]                                      │
│    maps?: any[]                                        │
│    codeBlocks?: any[]                                  │
│  }                                                     │
├───────────────────────────────────────────────────────┤
│  - NonMemoizedMarkdown(props): JSX.Element             │
│    ├─ sanitized: string  (strip thought tags, fix      │
│    │   URLs, fix spacing)                              │
│    ├─ Renders markdown-to-jsx with overrides:          │
│    │   code → Prism highlighting                       │
│    │   a → target="_blank"                             │
│    └─ Appends: charts, tables, maps, codeBlocks       │
│                                                        │
│  + Markdown = memo(NonMemoizedMarkdown)                │
└───────────────────────────────────────────────────────┘
     │ imports
     ├──▶ ChartRenderer
     ├──▶ TableRenderer
     ├──▶ CodeBlock
     └──▶ MapRenderer
```

### `app/components/ui/Typewriter.tsx`

```
┌───────────────────────────────────────────────────────┐
│  Typewriter.tsx                             «client»   │
├───────────────────────────────────────────────────────┤
│  «interface» TypewriterProps {                          │
│    text: string                                        │
│    speed?: number                     (default: 10)    │
│    onComplete?: () => void                             │
│    className?: string                                  │
│    charts?: any[]                                      │
│    tables?: any[]                                      │
│    codeBlocks?: any[]                                  │
│    renderContent: (text: string) => ReactNode          │
│  }                                                     │
├───────────────────────────────────────────────────────┤
│  State:                                                │
│   - displayedText: string                              │
│   - currentIndex: number                               │
├───────────────────────────────────────────────────────┤
│  + Typewriter = memo(FC<TypewriterProps>)               │
└───────────────────────────────────────────────────────┘
```

---

## 2. Chat Message Components

### `app/components/chat/chatMessage/MessageList.tsx`

```
┌──────────────────────────────────────────────────────────────┐
│  MessageList.tsx                                              │
├──────────────────────────────────────────────────────────────┤
│  «interface» Message {                          «exported»    │
│    role: 'user' | 'assistant' | 'system'                     │
│    content: string                                            │
│    images?: string[]                                          │
│    charts?: any[]                                             │
│    tables?: any[]                                             │
│    maps?: any[]                                               │
│    codeBlocks?: Array<{code: string, language: string}>       │
│    planContent?: string                                       │
│    isNewMessage?: boolean                                     │
│  }                                                            │
├──────────────────────────────────────────────────────────────┤
│  «interface» MessageListProps {                               │
│    messages: Message[]                                        │
│    isLoading: boolean                                         │
│    loadingStatus?: string                                     │
│    onRegenerate?: (messageIndex: number) => void              │
│    onCopy?: (content: string) => void                         │
│    onEdit?: (messageIndex: number, content: string) => void   │
│    onTypingComplete?: (messageIndex: number) => void          │
│    onViewPlan?: (planContent: string) => void                 │
│  }                                                            │
├──────────────────────────────────────────────────────────────┤
│  State:                                                       │
│   - hoveredIndex: number | null                               │
│   - copiedIndex: number | null                                │
│   - editingIndex: number | null                               │
│   - editContent: string                                       │
├──────────────────────────────────────────────────────────────┤
│  + MessageList(props): JSX.Element               «exported»   │
│    ├─ handleCopy(content, index): Promise<void>               │
│    ├─ handleEdit(index): void                                 │
│    └─ handleSaveEdit(index): void                             │
└──────────────────────────────────────────────────────────────┘
     │ imports
     ├──▶ ChartRenderer
     ├──▶ TableRenderer
     ├──▶ CodeBlock
     └──▶ MessageContent
```

### `app/components/chat/chatMessage/MessageContent.tsx`

```
┌───────────────────────────────────────────────────────────┐
│  MessageContent.tsx                            «client»    │
├───────────────────────────────────────────────────────────┤
│  «interface» MessageContentProps {                         │
│    content: string                                         │
│    isUser: boolean                                         │
│    isNewMessage?: boolean                                  │
│    onCharacterTyped?: () => void                           │
│    onComplete?: () => void                                 │
│    charts?: any[]                                          │
│    tables?: any[]                                          │
│    maps?: any[]                                            │
│    codeBlocks?: any[]                                      │
│  }                                                         │
├───────────────────────────────────────────────────────────┤
│  + MessageContent(props): JSX.Element         «exported»   │
│    ├─ if isUser → plain text div                           │
│    ├─ if isNewMessage → Typewriter + Markdown              │
│    └─ else → Markdown only                                 │
└───────────────────────────────────────────────────────────┘
     │ imports
     ├──▶ Markdown
     └──▶ Typewriter
```

### `app/components/chat/chatMessage/ChartRenderer.tsx`

```
┌───────────────────────────────────────────────────────────────────┐
│  ChartRenderer.tsx                                     «client»   │
├───────────────────────────────────────────────────────────────────┤
│  «interface» ChartRendererProps {                                  │
│    chartData: any                                                  │
│  }                                                                 │
│                                                                    │
│  «type» ChartType = 'bar' | 'line' | 'pie' | 'doughnut'          │
│                                                                    │
│  «type» NormalizedChart {                                          │
│    type: ChartType                                                 │
│    title?: string                                                  │
│    data: {                                                         │
│      labels: string[]                                              │
│      datasets: Array<{                                             │
│        label?: string                                              │
│        data: Array<number | null>                                  │
│        backgroundColor?: string | string[]                         │
│        borderColor?: string | string[]                             │
│        hoverBackgroundColor?: string | string[]                    │
│        [key: string]: any                                          │
│      }>                                                            │
│    }                                                               │
│    options?: any                                                   │
│  }                                                                 │
├───────────────────────────────────────────────────────────────────┤
│  - toNumeric(value: any): number | null                            │
│  - normalizeChartData(input: any): NormalizedChart | null          │
│  - buildChartOptions(chart: NormalizedChart): object                │
│  - generateColorPalette(count: number): string[]                   │
├───────────────────────────────────────────────────────────────────┤
│  + ChartRenderer({chartData}): JSX.Element            «exported»   │
│    ├─ Normalizes diverse AI JSON formats                           │
│    ├─ Creates Chart.js instance on <canvas>                        │
│    └─ Download as PNG button                                       │
└───────────────────────────────────────────────────────────────────┘
     │ uses
     └──▶ window.Chart (Chart.js CDN global)
```

### `app/components/chat/chatMessage/TableRenderer.tsx`

```
┌──────────────────────────────────────────────────────────┐
│  TableRenderer.tsx                             «client»   │
├──────────────────────────────────────────────────────────┤
│  «interface» TableData {                                  │
│    title?: string                                         │
│    headers?: string[]                                     │
│    columns?: string[]                                     │
│    rows: (string | number)[][]                            │
│  }                                                        │
│                                                           │
│  «interface» TableRendererProps {                          │
│    tableData: TableData                                   │
│    size?: 'sm' | 'md' | 'lg'                              │
│    className?: string                                     │
│  }                                                        │
├──────────────────────────────────────────────────────────┤
│  - normalizeKey(value: any): string                       │
│  - isEmptyCell(value: any): boolean                       │
├──────────────────────────────────────────────────────────┤
│  + TableRenderer(props): JSX.Element | null   «exported»  │
│    ├─ Auto-detect headers from columns/headers/header     │
│    ├─ Convert object arrays → row arrays                  │
│    ├─ Filter empty columns                                │
│    └─ Render <table> with ai-table CSS classes            │
└──────────────────────────────────────────────────────────┘
```

### `app/components/chat/chatMessage/MapRenderer.tsx`

```
┌──────────────────────────────────────────────────────────────┐
│  MapRenderer.tsx                                  «client»    │
├──────────────────────────────────────────────────────────────┤
│  «type» AccidentMapPoint {                                    │
│    lat?: number | string                                      │
│    lon?: number | string                                      │
│    lng?: number | string                                      │
│    latitude?: number | string                                 │
│    longitude?: number | string                                │
│    location?: string                                          │
│    point?: string                                             │
│    road?: string                                              │
│    area?: string                                              │
│    date?: string                                              │
│    time?: string                                              │
│    vehicleType?: string                                       │
│    vehicleTypes?: string[]                                    │
│    raw?: Record<string, any>                                  │
│  }                                                            │
│                                                               │
│  «type» MapPayload {                                          │
│    title?: string                                             │
│    subtitle?: string                                          │
│    points?: AccidentMapPoint[]                                │
│    center?: {lat?: number, lon?: number, lng?: number}        │
│    zoom?: number                                              │
│  }                                                            │
│                                                               │
│  «interface» MapRendererProps {                                │
│    mapData: MapPayload                                        │
│  }                                                            │
├──────────────────────────────────────────────────────────────┤
│  - toNumber(value: any): number | null                        │
│  - extractCoords(point): {lat, lon} | null                    │
├──────────────────────────────────────────────────────────────┤
│  + MapRenderer({mapData}): JSX.Element | null     «exported»  │
│    ├─ Dynamic import: react-leaflet (SSR-safe)                │
│    ├─ CircleMarker for each point                             │
│    ├─ Popup with point details                                │
│    └─ Expandable fullscreen toggle                            │
└──────────────────────────────────────────────────────────────┘
```

### `app/components/chat/chatMessage/CodeBlock.tsx`

```
┌──────────────────────────────────────────────┐
│  CodeBlock.tsx                     «client»   │
├──────────────────────────────────────────────┤
│  «interface» CodeBlockProps {                 │
│    code: string                               │
│    language: string                           │
│  }                                            │
├──────────────────────────────────────────────┤
│  + CodeBlock(props): JSX.Element  «exported»  │
│    └─ Prism.highlightElement(codeRef)         │
└──────────────────────────────────────────────┘
     │ uses
     └──▶ window.Prism (Prism.js CDN global)
```

### `app/components/chat/chatMessage/ProjectPlan.tsx`

```
┌───────────────────────────────────────────────────────────────┐
│  ProjectPlan.tsx                                   «client»    │
├───────────────────────────────────────────────────────────────┤
│  «interface» ProjectPlanProps {                                 │
│    content?: string                                             │
│    isLoading?: boolean                                          │
│    status?: string                                              │
│    onClose?: () => void                                         │
│  }                                                              │
│                                                                 │
│  «const» DOC_CONFIG {                                           │
│    font: 'TH Sarabun PSK'                                      │
│    sizeMain: 32   (16pt)                                        │
│    sizeHeader: 40  (20pt)                                       │
│    sizeTitle: 56   (28pt)                                       │
│    margins: {top, right, bottom, left}                          │
│  }                                                              │
├───────────────────────────────────────────────────────────────┤
│  + ProjectPlan(props): JSX.Element | null         «exported»   │
│    ├─ formatReferenceBlock(text): string                        │
│    ├─ parseSections(markdown): Section[]                        │
│    ├─ sectionToDocxElements(section): DocxElement[]             │
│    ├─ handleExportDocx(): Promise<void>                         │
│    │   └─ Uses: docx.Document, Packer, Paragraph, Table, etc.  │
│    ├─ handleExportImage(): Promise<void>                        │
│    │   └─ Uses: html2canvas                                     │
│    └─ Renders: Markdown + ChartRenderer + TableRenderer + Map   │
└───────────────────────────────────────────────────────────────┘
     │ imports
     ├──▶ docx (Document, Packer, Paragraph, TextRun, Table, etc.)
     ├──▶ file-saver (saveAs)
     ├──▶ html2canvas
     ├──▶ markdown-to-jsx
     ├──▶ ChartRenderer
     ├──▶ TableRenderer
     └──▶ MapRenderer
```

---

## 3. Chat Input & Prompt Files

### `app/components/chat/inputArea/ChatInputArea.tsx`

```
┌───────────────────────────────────────────────────────────────────┐
│  ChatInputArea.tsx                                                 │
├───────────────────────────────────────────────────────────────────┤
│  «interface» ChatInputAreaProps {                                   │
│    onSend: (prompt: string, imageUrls?: string[],                  │
│             files?: File[], selectedTool?: string | null) => void   │
│    isLoading: boolean                                               │
│    onSendWithFiles?: (prompt: string, files: File[],                │
│                       imageUrls?: string[]) => void                 │
│    onStop?: () => void                                              │
│  }                                                                  │
│                                                                     │
│  «const» TOOL_PROMPTS {                                             │
│    search, compare, summary, chart, plan, database,                 │
│    deepResearch, promptA, promptB, promptC                          │
│  }                                                                  │
│                                                                     │
│  - PopupMenuItem({icon, text, onClick, disabled}): JSX.Element      │
├───────────────────────────────────────────────────────────────────┤
│  State:                                                             │
│   - prompt: string                                                  │
│   - openPopup: string | null                                        │
│   - files: File[]                                                   │
│   - previews: string[]                                              │
│   - selectedTool: string | null                                     │
│   - isRecording: boolean                                            │
├───────────────────────────────────────────────────────────────────┤
│  + ChatInputArea(props): JSX.Element                   «exported»   │
│    ├─ handleSend(): void                                            │
│    ├─ handleKeyDown(e): void                                        │
│    ├─ handleFileChange(e): void                                     │
│    ├─ handleRemoveFile(index): void                                 │
│    ├─ handleToolSelect(tool): void                                  │
│    ├─ handleVoiceInput(): void                                      │
│    ├─ handleCameraCapture(): void                                   │
│    └─ renderToolMenu(): JSX.Element                                 │
└───────────────────────────────────────────────────────────────────┘
```

### `app/components/chat/ChatInterface.tsx`

```
┌────────────────────────────────────────────────────────────────────────┐
│  ChatInterface.tsx                                          «client»   │
├────────────────────────────────────────────────────────────────────────┤
│  «interface» ChatInterfaceProps {                                       │
│    onSelectSession?: (sessionId: string) => void                        │
│  }                                                                      │
│                                                                         │
│  «type» AdminApiCallPlan {                                              │
│    endpoint: 'accident' | 'chatweather' | 'thaijo' | 'diabetes'        │
│              | 'mental'                                                  │
│    payload: Record<string, any>                                         │
│  }                                                                      │
│                                                                         │
│  «type» AdminApiIntentDecision {                                        │
│    useAccident?: boolean                                                │
│    useChatweather?: boolean                                             │
│    useThaijo?: boolean                                                  │
│    useDiabetes?: boolean                                                │
│    useMental?: boolean                                                  │
│    accidentMessage?: string                                             │
│    diabetesMessage?: string                                             │
│    mentalMessage?: string                                               │
│    mentalTable?: string                                                 │
│    thaijoTerm?: string                                                  │
│    thaijoPage?: number                                                  │
│    thaijoSize?: number                                                  │
│    lat?: number                                                         │
│    lon?: number                                                         │
│    days?: number                                                        │
│  }                                                                      │
├────────────────────────────────────────────────────────────────────────┤
│  State:                                                                 │
│   - messages: Message[]                                                 │
│   - isLoading: boolean                                                  │
│   - loadingStatus: string                                               │
│   - planContent: string                                                 │
│   - showPlanPanel: boolean                                              │
│   - leftWidth: number                                                   │
│   - isResizing: boolean                                                 │
│   - allReferences: any[]                                                │
│   - requireLogin: boolean                                               │
│   - userStatus: 'Active' | 'Inactive' | 'Unknown'                      │
│   - activationChecked: boolean                                          │
├────────────────────────────────────────────────────────────────────────┤
│  + ChatInterface(props): JSX.Element                       «exported»   │
│                                                                         │
│  AI Processing Functions:                                               │
│   ├─ extractFollowUpsAndClean(text): {cleaned, followUps}               │
│   ├─ sanitizeTail(text): string                                         │
│   ├─ simplifyReferenceLinks(text): string                               │
│   ├─ enforceReferenceProducer(text, producers): string                  │
│   ├─ removeDocumentReferenceSection(text): string                       │
│   ├─ fixCitationSpacing(text): string                                   │
│   ├─ readGeminiSseText(response): Promise<string>                       │
│   ├─ aiDetectTool(text): Promise<string | null>                         │
│   ├─ aiPlanAdminApiCalls(text): Promise<AdminApiCallPlan[]>             │
│   ├─ runPlannedAdminApis(plans): Promise<{context, raw}>                │
│   └─ searchRelevantFiles(query): Promise<any[]>                         │
│                                                                         │
│  Session Management:                                                    │
│   ├─ handleLoginSuccess(): void                                         │
│   ├─ handleSend(prompt, imageUrls, files, tool): Promise<void>          │
│   ├─ handleStop(silent?): void                                          │
│   └─ handleRegenerate(index): void                                      │
└────────────────────────────────────────────────────────────────────────┘
     │ imports
     ├──▶ MessageList, Message (chatMessage/)
     ├──▶ ChatInputArea (inputArea/)
     ├──▶ ProjectPlan (chatMessage/)
     ├──▶ LoginPopup (auth/)
     ├──▶ useChatHistory (hooks/)
     ├──▶ auth (fetchWithAuth, isUserLoggedIn, getCurrentUser)
     ├──▶ chatStorage (addMessage, createChatSession, etc.)
     └──▶ All prompt*.js files (PROMPT_CHAT, PROMPT_PLAN, etc.)
```

### Prompt Files (12 files)

```
┌────────────────────────────────────────────────────────────┐
│  prompt*.js files (all .js, not .ts)                        │
├────────────────────────────────────────────────────────────┤
│                                                             │
│  prompta.js         → export const PROMPT_A: string         │
│  promptb.js         → export const PROMPT_B: string         │
│  promptc.js         → export const PROMPT_C: string         │
│  promptchat.js      → export const PROMPT_CHAT: string      │
│  promptplan.js      → export const PROMPT_PLAN: string      │
│  promptsearch.js    → export const PROMPT_SEARCH: string    │
│  promptsummary.js   → export const PROMPT_SUMMARY: string   │
│  promptconsult.js   → export const PROMPT_CONSULT: string   │
│  promptcompare.js   → export const PROMPT_COMPARE: string   │
│  promptchart_doc.js → export const PROMPT_CHART_DOC: string │
│  promptdeepresearch.js → export const PROMPT_DEEPRESEARCH   │
│  promptstepRead.js  → export const PROMPT_STEP_READ: string │
│                                                             │
│  Each exports a single large string constant containing     │
│  Thai-language system prompts for Gemini AI.                │
└────────────────────────────────────────────────────────────┘
     │ consumed by
     └──▶ ChatInterface.tsx
```

---

## 4. Admin Components

### `app/admin/components/FileManager.tsx`

```
┌────────────────────────────────────────────────────────────────┐
│  FileManager.tsx                                    «client»    │
├────────────────────────────────────────────────────────────────┤
│  «interface» FileItem {                                         │
│    id: string                                                   │
│    name: string                                                 │
│    type: 'file' | 'folder'                                      │
│    size?: number                                                │
│    modifiedDate: Date                                           │
│    path: string                                                 │
│  }                                                              │
│                                                                 │
│  «interface» FileManagerProps {                                  │
│    refreshTrigger?: number                                      │
│    onFolderSelect?: (folderPath: string) => void                │
│    onUploadComplete?: (data: {fileName, apaData}) => void       │
│    lastUploadData?: {fileName: string, apaData: any} | null     │
│  }                                                              │
├────────────────────────────────────────────────────────────────┤
│  State (20+ state variables):                                   │
│   - files: FileItem[]                                           │
│   - currentPath: string                                         │
│   - selectedFile: string | null                                 │
│   - selectedFiles: Set<string>                                  │
│   - isEditModalOpen, isViewModalOpen, isApaModalOpen: boolean   │
│   - apaData, apaLoading, bulkApaLoading                        │
│   - apaExistsMap: Record<string, boolean>                       │
│   ... etc                                                       │
├────────────────────────────────────────────────────────────────┤
│  + FileManager(props): JSX.Element                  «exported»  │
│    ├─ loadFiles(): Promise<void>                                │
│    ├─ handleNavigate(path): void                                │
│    ├─ handleRename(file, newName): Promise<void>                │
│    ├─ handleDelete(file): Promise<void>                         │
│    ├─ handleBulkDelete(): Promise<void>                         │
│    ├─ handleViewApa(file): Promise<void>                        │
│    ├─ handleBulkApa(): Promise<void>                            │
│    ├─ handleDownload(file): void                                │
│    └─ handleView(file): void                                    │
└────────────────────────────────────────────────────────────────┘
```

### `app/admin/components/FileUploader.tsx`

```
┌────────────────────────────────────────────────────────────┐
│  FileUploader.tsx                               «client»    │
├────────────────────────────────────────────────────────────┤
│  «interface» FileUploaderProps {                             │
│    onUploadSuccess?: (data: {fileName, apaData}) => void    │
│    selectedFolder?: string           (default: '/')         │
│    externalApiUrl?: string                                  │
│  }                                                          │
│                                                             │
│  «interface» UploadedFile {                                  │
│    id: string                                               │
│    file: File                                               │
│    progress: number                                         │
│    status: 'uploading' | 'success' | 'error'               │
│    error?: string                                           │
│  }                                                          │
├────────────────────────────────────────────────────────────┤
│  State:                                                     │
│   - uploadedFiles: UploadedFile[]                           │
│   - isDragging: boolean                                     │
│   - isModalOpen: boolean                                    │
├────────────────────────────────────────────────────────────┤
│  + FileUploader(props): JSX.Element             «exported»  │
│    ├─ handleDragOver/Leave/Drop(e): void                    │
│    ├─ handleFileSelect(files: FileList): void               │
│    ├─ uploadFile(file: File): Promise<void>                 │
│    └─ removeFile(id: string): void                          │
└────────────────────────────────────────────────────────────┘
```

---

## 5. Admin Pages

### `app/admin/page.tsx`

```
┌───────────────────────────────────────────────┐
│  admin/page.tsx                     «client»   │
├───────────────────────────────────────────────┤
│  + AdminPage(): JSX.Element        «default»   │
│    ├─ Fetches /api/files/apa                    │
│    ├─ Displays nav cards to sub-pages           │
│    └─ Shows reference count                     │
└───────────────────────────────────────────────┘
```

### `app/admin/approve/page.tsx`

```
┌─────────────────────────────────────────────────────────┐
│  approve/page.tsx                            «client»    │
├─────────────────────────────────────────────────────────┤
│  «type» ApprovalFilter = 'all' | 'approved' | 'pending' │
│                                                          │
│  «interface» AdminUserRow {                              │
│    id: number                                            │
│    name: string                                          │
│    email: string                                         │
│    role: 'admin' | 'user'                                │
│    approved: boolean                                     │
│    disabled: boolean                                     │
│    activationStatus: 'Active' | 'Inactive'               │
│    registeredAt: string                                  │
│    lastLoginAt: string | null                            │
│    freelancerType: string | null                         │
│    agencyName: string | null                             │
│  }                                                       │
│                                                          │
│  «interface» ListResponse {                              │
│    users: AdminUserRow[]                                 │
│    total: number                                         │
│    page: number                                          │
│    pageSize: number                                      │
│  }                                                       │
├─────────────────────────────────────────────────────────┤
│  + ApprovePage(): JSX.Element                «default»   │
│    ├─ fetchUsers(): Promise<void>                        │
│    ├─ handleApprove(userId): Promise<void>               │
│    ├─ handleDisable(userId): Promise<void>               │
│    └─ handleRoleChange(userId, role): Promise<void>      │
└─────────────────────────────────────────────────────────┘
     │ imports
     ├──▶ fetchWithAuth (auth.ts)
     └──▶ hasAdminAccess (roleUtils.ts)
```

### `app/admin/diabetes-chat/page.tsx`

```
┌────────────────────────────────────────────────────────┐
│  diabetes-chat/page.tsx                     «client»    │
├────────────────────────────────────────────────────────┤
│  «type» ChatMessage {                                   │
│    id: string                                           │
│    role: 'user' | 'assistant'                           │
│    text: string                                         │
│    time: string                                         │
│    chart?: any                                          │
│  }                                                      │
├────────────────────────────────────────────────────────┤
│  + DiabetesChatPage(): JSX.Element          «default»   │
│    ├─ sendMessage(): Promise<void>                      │
│    └─ Calls POST /api/admin/diabetes                    │
└────────────────────────────────────────────────────────┘
     │ imports
     ├──▶ Markdown (ui/)
     ├──▶ ChartRenderer (chatMessage/)
     └──▶ getAuthToken (auth.ts)
```

### `app/admin/mental/page.tsx`

```
┌────────────────────────────────────────────────────────┐
│  mental/page.tsx                            «client»    │
├────────────────────────────────────────────────────────┤
│  «type» ChatMessage {                                   │
│    id: string                                           │
│    role: 'user' | 'assistant'                           │
│    text: string                                         │
│    time: string                                         │
│    chart?: any                                          │
│  }                                                      │
├────────────────────────────────────────────────────────┤
│  + MentalHealthChatPage(): JSX.Element      «default»   │
│    ├─ sendMessage(): Promise<void>                      │
│    └─ Calls POST /api/admin/mental                      │
└────────────────────────────────────────────────────────┘
     │ imports
     ├──▶ Markdown (ui/)
     ├──▶ ChartRenderer (chatMessage/)
     └──▶ getAuthToken (auth.ts)
```

### `app/admin/references/page.tsx`

```
┌──────────────────────────────────────────────────┐
│  references/page.tsx                  «client»    │
├──────────────────────────────────────────────────┤
│  «interface» ApaReference {                       │
│    fileName: string                               │
│    path: string                                   │
│    apa: any                                       │
│    lastModified: Date                             │
│  }                                                │
├──────────────────────────────────────────────────┤
│  + ReferencesPage(): JSX.Element      «default»  │
│    ├─ loadAllReferences(): Promise<void>          │
│    ├─ Fetches /api/files + /api/files/apa         │
│    └─ Cross-references MinIO files with APA DB    │
└──────────────────────────────────────────────────┘
```

### `app/history_chat/page.tsx`

```
┌──────────────────────────────────────────────────────┐
│  history_chat/page.tsx                    «client»    │
├──────────────────────────────────────────────────────┤
│  State:                                               │
│   - searchQuery: string                               │
│   - selectedFilter: 'all'|'today'|'week'|'month'      │
│   - selectedChats: string[]                           │
│   - openMenuId: string | null                         │
├──────────────────────────────────────────────────────┤
│  + HistoryChatPage(): JSX.Element         «default»   │
│    ├─ Uses useChatHistory hook                        │
│    ├─ handleSelectChat(id): void                      │
│    ├─ handleDeleteChat(id): void                      │
│    ├─ handleBulkDelete(): void                        │
│    └─ handleRename(id, name): void                    │
└──────────────────────────────────────────────────────┘
     │ imports
     └──▶ useChatHistory (hooks/)
```

---

## 6. API Routes — Auth

### `app/api/auth/login/route.ts`

```
┌──────────────────────────────────────────────────────────┐
│  auth/login/route.ts                                      │
├──────────────────────────────────────────────────────────┤
│  - pool: Pool (PostgreSQL)                                │
├──────────────────────────────────────────────────────────┤
│  + POST(req: NextRequest): NextResponse                   │
│    Input:  {email: string, password: string}              │
│    Output: {user: {id, name, email, role}, token: string} │
│    │                                                      │
│    ├─ Query: SELECT * FROM users WHERE email = $1         │
│    ├─ Check: password === plain text (⚠️ no hash)         │
│    ├─ Check: approved === true, disabled === false         │
│    ├─ Update: last_login timestamp                        │
│    └─ Token: Base64(userId:timestamp)                     │
└──────────────────────────────────────────────────────────┘
```

### `app/api/auth/register/route.ts`

```
┌──────────────────────────────────────────────────────────────┐
│  auth/register/route.ts                                       │
├──────────────────────────────────────────────────────────────┤
│  - pool: Pool                                                 │
├──────────────────────────────────────────────────────────────┤
│  + POST(req: NextRequest): NextResponse                       │
│    Input:  {name: string, email: string, password: string}    │
│    Output: {user: {id, name, email, role}, token: string}     │
│    │                                                          │
│    ├─ Validate: name, email, password.length >= 6             │
│    ├─ Check: duplicate email                                  │
│    ├─ INSERT: role='user', password=plain text (⚠️ no hash)   │
│    └─ Token: Base64(userId:timestamp)                         │
└──────────────────────────────────────────────────────────────┘
```

### `app/api/auth/logout/route.ts`

```
┌──────────────────────────────────────┐
│  auth/logout/route.ts                 │
├──────────────────────────────────────┤
│  + POST(req): NextResponse            │
│    └─ Returns success (no-op server)  │
└──────────────────────────────────────┘
```

---

## 7. API Routes — Chat & User

### `app/api/chat/sessions/route.ts`

```
┌──────────────────────────────────────────────────────────────────┐
│  chat/sessions/route.ts                                           │
├──────────────────────────────────────────────────────────────────┤
│  - pool: Pool                                                     │
├──────────────────────────────────────────────────────────────────┤
│  + GET = withAuth(handler)                                        │
│    Params: ?userId, ?filter, ?search                              │
│    Output: {sessions: ChatSession[]}                              │
│                                                                   │
│  + POST = withAuth(handler)                                       │
│    Input:  {sessionId, title, userId, messages: ChatMessage[]}    │
│    Output: {session: {id, title, userId, createdAt}}              │
│    │                                                              │
│    ├─ INSERT INTO chat_sessions                                   │
│    └─ INSERT INTO chat_messages (batch)                           │
│                                                                   │
│  + DELETE = withAuth(handler)                                     │
│    Params: ?id (single) or ?userId (bulk)                         │
│    Output: {success: true}                                        │
└──────────────────────────────────────────────────────────────────┘
```

### `app/api/user/profile/route.ts`

```
┌──────────────────────────────────────────────────────────┐
│  user/profile/route.ts                                    │
├──────────────────────────────────────────────────────────┤
│  - pool: Pool                                             │
├──────────────────────────────────────────────────────────┤
│  + GET = withAuth(handler)                                │
│    Output: {user: {id, name, email, approved, disabled,   │
│             activationStatus: 'Active'|'Inactive'}}       │
│    │                                                      │
│    └─ Runtime column detection (information_schema)       │
│                                                           │
│  + PUT = withAuth(handler)                                │
│    Input:  {name?: string}                                │
│    Output: {user: {...updated}}                           │
└──────────────────────────────────────────────────────────┘
```

---

## 8. API Routes — Files & Folders

### `app/api/files/route.ts`

```
┌───────────────────────────────────────────────────────────────┐
│  files/route.ts                                                │
├───────────────────────────────────────────────────────────────┤
│  - pool: Pool                                                  │
│  - Global polyfills: DOMMatrix, ImageData, Path2D              │
├───────────────────────────────────────────────────────────────┤
│  + GET(req): NextResponse                                      │
│    Params: ?path, ?recursive                                   │
│    Output: {files: [{name, type, size, path, modifiedDate}]}   │
│                                                                │
│  + POST(req): NextResponse                                     │
│    Input:  FormData {file, path, folder}                       │
│    Output: {success, fileName, apaData}                        │
│    │                                                           │
│    ├─ Upload to MinIO                                          │
│    ├─ Extract text (pdf-parse / mammoth)                       │
│    ├─ Gemini AI → APA metadata JSON                            │
│    └─ Store in file_apa_metadata table                         │
│                                                                │
│  + DELETE(req): NextResponse                                   │
│    Params: ?path, ?name                                        │
│    Output: {success}                                           │
└───────────────────────────────────────────────────────────────┘
```

### `app/api/files/apa/route.ts`

```
┌───────────────────────────────────────────────────────────────┐
│  files/apa/route.ts                                            │
├───────────────────────────────────────────────────────────────┤
│  - pool: Pool                                                  │
│  - EMPTY_APA_SCHEMA: object                                    │
│  - Config: MIN_TEXT_LENGTH_SKIP_VISION,                        │
│            MAX_MODEL_CONTENT_CHARS, ENABLE_VISION_FOR_PDF      │
├───────────────────────────────────────────────────────────────┤
│  + GET(req): NextResponse                                      │
│    Params: ?name, ?path (optional — if none, return all)       │
│    Output: {success, references: [{apa, meta}]}                │
│                                                                │
│  + POST(req): NextResponse                                     │
│    Input:  {fileName, filePath, forceRegenerate}               │
│    Output: {success, apa}                                      │
│    │                                                           │
│    ├─ Download file from MinIO                                 │
│    ├─ Extract text                                             │
│    ├─ Gemini AI → APA JSON                                     │
│    └─ UPSERT file_apa_metadata                                 │
└───────────────────────────────────────────────────────────────┘
```

### `app/api/files/download/route.ts` & `view/route.ts`

```
┌────────────────────────────────────────────────────────┐
│  files/download/route.ts                                │
├────────────────────────────────────────────────────────┤
│  + GET(req): NextResponse                               │
│    Params: ?path, ?name                                 │
│    Output: Binary file (Content-Disposition: attachment) │
│    └─ minioClient.getObject → Buffer → Response         │
├────────────────────────────────────────────────────────┤
│  - encodeRFC5987(str): string                           │
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│  files/view/route.ts                                    │
├────────────────────────────────────────────────────────┤
│  + GET(req): NextResponse                               │
│    Params: ?path, ?name                                 │
│    Output: Binary file (Content-Disposition: inline)     │
│    └─ Same as download but inline + Cache-Control        │
├────────────────────────────────────────────────────────┤
│  - encodeRFC5987(str): string                           │
└────────────────────────────────────────────────────────┘
```

### `app/api/folders/route.ts`

```
┌──────────────────────────────────────────────────┐
│  folders/route.ts                                 │
├──────────────────────────────────────────────────┤
│  + POST(req): NextResponse                        │
│    Input:  {path, name}                           │
│    Output: {success, name}                        │
│    └─ Creates .folder marker in MinIO             │
│                                                   │
│  + DELETE(req): NextResponse                      │
│    Params: ?path, ?name                           │
│    Output: {success}                              │
│    └─ Deletes all objects under prefix            │
└──────────────────────────────────────────────────┘
     │ imports
     └──▶ lib/minio (minioClient, MINIO_BUCKET, buildObjectName)
```

---

## 9. API Routes — Admin

### `app/api/admin/users/route.ts`

```
┌───────────────────────────────────────────────────────────────┐
│  admin/users/route.ts                                          │
├───────────────────────────────────────────────────────────────┤
│  - pool: Pool                                                  │
│  - ensureAdmin(userId: number): Promise<void>                  │
│  - getApprovalColumnsFlags(): Promise<{hasApproved, hasDisab}> │
├───────────────────────────────────────────────────────────────┤
│  + GET = withAuth(handler)                                     │
│    Params: ?approval, ?search, ?page, ?pageSize                │
│    Output: {users: AdminUser[], total, page, pageSize}         │
│                                                                │
│  + POST = withAuth(handler)                                    │
│    Input:  {name, email, password, role, approved, disabled}   │
│    Output: {user: AdminUser}                                   │
└───────────────────────────────────────────────────────────────┘
```

### `app/api/admin/accident/route.ts`

```
┌──────────────────────────────────────────────────────────────┐
│  admin/accident/route.ts                                      │
├──────────────────────────────────────────────────────────────┤
│  - pool: Pool                                                 │
│  - ensureAdmin(userId): Promise<void>                         │
│  - accidentSchema: string (hardcoded table schema for prompt) │
├──────────────────────────────────────────────────────────────┤
│  + POST = withAuth(handler)                                   │
│    Input:  {message: string}                                  │
│    Output: {sql, reply, total, rows: any[]}                   │
│    │                                                          │
│    ├─ Gemini generates SQL from natural language + schema     │
│    ├─ Execute SQL on PostgreSQL                               │
│    └─ Gemini summarizes results in Thai                       │
└──────────────────────────────────────────────────────────────┘
```

### `app/api/admin/diabetes/route.ts`

```
┌──────────────────────────────────────────────────────────────┐
│  admin/diabetes/route.ts                                      │
├──────────────────────────────────────────────────────────────┤
│  - pool: Pool                                                 │
│  - ensureAdmin(userId): Promise<void>                         │
│  - diabetesSchema: string (hardcoded column descriptions)     │
├──────────────────────────────────────────────────────────────┤
│  + POST = withAuth(handler)                                   │
│    Input:  {message: string}                                  │
│    Output: {sql, reply, chart?, total, rows: any[]}           │
│    │                                                          │
│    ├─ Gemini generates SQL + optional chart config            │
│    ├─ Execute SQL on PostgreSQL                               │
│    └─ Return rows + AI reply + chart data                     │
└──────────────────────────────────────────────────────────────┘
```

### `app/api/admin/mental/route.ts`

```
┌──────────────────────────────────────────────────────────────┐
│  admin/mental/route.ts                                        │
├──────────────────────────────────────────────────────────────┤
│  - pool: Pool                                                 │
│  - parseToken(req): number                                    │
│  - ensureAdmin(userId): Promise<void>                         │
│  - getTableSchema(tableName): Promise<string>                 │
├──────────────────────────────────────────────────────────────┤
│  + GET(req): NextResponse                                     │
│    Output: {tables: [{name, columns, sampleData}]}            │
│    └─ Lists all public tables with schema info                │
│                                                               │
│  + POST(req): NextResponse                                    │
│    Input:  {message, tableName}                               │
│    Output: {sql, reply, chart?, total, tableName, rows: any[]}│
│    │                                                          │
│    ├─ Dynamic schema detection from tableName                 │
│    ├─ Gemini generates SQL + chart config                     │
│    └─ Execute SQL on PostgreSQL                               │
└──────────────────────────────────────────────────────────────┘
```

### `app/api/admin/chatweather/route.ts`

```
┌──────────────────────────────────────────────────────────────┐
│  admin/chatweather/route.ts                                   │
├──────────────────────────────────────────────────────────────┤
│  - pool: Pool                                                 │
│  - ensureAdmin(userId): Promise<void>                         │
│  - weatherCodeToText(code): string                            │
│  - toTableRows(openMeteo, days): Row[]                        │
├──────────────────────────────────────────────────────────────┤
│  + POST = withAuth(handler)                                   │
│    Input:  {lat, lon, days}                                   │
│    Output: {lat, lon, days, summary, table, reply}            │
│    │                                                          │
│    ├─ Fetch Open-Meteo API                                    │
│    ├─ Convert to Thai weather descriptions                    │
│    └─ Gemini AI summary of forecast                           │
└──────────────────────────────────────────────────────────────┘
```

### `app/api/admin/thaijo/route.ts`

```
┌──────────────────────────────────────────────────┐
│  admin/thaijo/route.ts                            │
├──────────────────────────────────────────────────┤
│  - THAIJO_API_URL: string (env)                   │
├──────────────────────────────────────────────────┤
│  + POST(req): NextResponse                        │
│    Input:  {term, page, size, strict, ...}        │
│    Output: ThaiJO API response (passthrough)      │
│    │                                              │
│    ├─ Dynamic timeout (30s + 10s per article)     │
│    ├─ AbortController for timeout                 │
│    └─ Proxy to THAIJO_API_URL                     │
└──────────────────────────────────────────────────┘
```

### `app/api/admin/csv-import/route.ts`

```
┌──────────────────────────────────────────────────────────────┐
│  admin/csv-import/route.ts                                    │
├──────────────────────────────────────────────────────────────┤
│  - pool: Pool                                                 │
│  - ensureAdmin(userId): Promise<void>                         │
│  - tableExists(table): Promise<boolean>                       │
│  - getTableColumns(table): Promise<ColumnInfo[]>              │
│  - normalizeValue(value, dataType): any                       │
│  - convertExcelSerial(serial): string                         │
├──────────────────────────────────────────────────────────────┤
│  + POST = withAuth(handler)                                   │
│    Input:  FormData {file: CSV, tableName, mode}              │
│    Output: {success, inserted, skipped, errors}               │
│    │                                                          │
│    ├─ Parse CSV with csv-parse/sync                           │
│    ├─ Auto-create table if not exists                         │
│    ├─ Type coercion (dates, booleans, numbers)                │
│    └─ Batch INSERT with error tolerance                       │
└──────────────────────────────────────────────────────────────┘
```

### `app/api/admin/db-table/route.ts`

```
┌──────────────────────────────────────────────────────────────┐
│  admin/db-table/route.ts                                      │
├──────────────────────────────────────────────────────────────┤
│  - pool: Pool                                                 │
│  - ensureAdmin(userId): Promise<void>                         │
│  - quoteIdentifier(name): string                              │
│  - normalizeValue(value, dataType): any                       │
├──────────────────────────────────────────────────────────────┤
│  + GET = withAuth(handler)                                    │
│    Params: ?table, ?page, ?pageSize, ?search                  │
│    Output: {tables: string[]} or {rows, columns, total}       │
│                                                               │
│  + POST = withAuth(handler)                                   │
│    Input:  {table, row: Record<string, any>}                  │
│    Output: {success, row}                                     │
│                                                               │
│  + PUT = withAuth(handler)                                    │
│    Input:  {table, id, updates: Record<string, any>}          │
│    Output: {success, row}                                     │
│                                                               │
│  + DELETE = withAuth(handler)                                 │
│    Input:  {table, id} or {table, ids: number[]}              │
│    Output: {success, deleted}                                 │
└──────────────────────────────────────────────────────────────┘
```

---

## 10. API Routes — Weather & Planning

### `app/api/weather/route.ts`

```
┌──────────────────────────────────────────────────────────────┐
│  weather/route.ts                                             │
├──────────────────────────────────────────────────────────────┤
│  - Hardcoded data:                                            │
│    PROVINCE_DATA: {name, lat, lon, districts[]}               │
│    (4 provinces: Bangkok, Chiang Mai, Khon Kaen, Songkhla)    │
│  - weatherCodeToText(code): string                            │
├──────────────────────────────────────────────────────────────┤
│  + GET(req): NextResponse                                     │
│    Params: ?province, ?district, ?subdistrict, ?days          │
│    Output: {province, district, subdistrict, lat, lon,        │
│             forecasts: [{date, temp_max, temp_min,             │
│             weather_code, weather_text}]}                      │
│    └─ Fetches https://api.open-meteo.com/v1/forecast          │
└──────────────────────────────────────────────────────────────┘
```

### `app/api/planning/history/route.ts`

```
┌──────────────────────────────────────────────────────────────┐
│  planning/history/route.ts                                    │
├──────────────────────────────────────────────────────────────┤
│  - pool: Pool                                                 │
├──────────────────────────────────────────────────────────────┤
│  + POST(req): NextResponse                                    │
│    Input:  {session_id, user_id, selected_tool, query,        │
│             files, response, status, duration_ms}              │
│    Output: {success, id}                                      │
│    └─ INSERT INTO planning_history                            │
└──────────────────────────────────────────────────────────────┘
```

---

## 11. Hooks

### `app/hooks/useChatHistory.ts`

```
┌───────────────────────────────────────────────────────────────────┐
│  useChatHistory.ts                                                 │
├───────────────────────────────────────────────────────────────────┤
│  + useChatHistory(): {                                             │
│      sessions: ChatSession[]                                       │
│      isLoading: boolean                                            │
│      currentSessionId: string | null                               │
│      createNewSession(title, msgs): Promise<string>                │
│      addMessageToSession(sessionId, msg): Promise<void>            │
│      loadSession(sessionId): Promise<ChatSession | null>           │
│      loadSessions(): Promise<void>                                 │
│      deleteSession(sessionId): Promise<void>                       │
│      deleteSessions(ids: string[]): Promise<void>                  │
│      renameSession(id, title): Promise<void>                       │
│      search(query): void                                           │
│      filterByDate(filter): void                                    │
│      resetFilter(): void                                           │
│      resetCurrentSession(): void                                   │
│    }                                                               │
└───────────────────────────────────────────────────────────────────┘
     │ imports
     └──▶ chatStorage (all functions)
```

---

## 12. Utilities

### `app/utils/auth.ts`

```
┌───────────────────────────────────────────────────────────────┐
│  auth.ts                                                       │
├───────────────────────────────────────────────────────────────┤
│  + isUserLoggedIn(): boolean                                   │
│    └─ Checks localStorage for 'user' key                      │
│                                                                │
│  + getCurrentUser(): {id, name, email, role} | null            │
│    └─ JSON.parse(localStorage.getItem('user'))                 │
│                                                                │
│  + getAuthToken(): string | null                               │
│    └─ localStorage.getItem('token')                            │
│                                                                │
│  + requireAuth(): {id, name, email, role}                      │
│    └─ Throws if not logged in                                  │
│                                                                │
│  + fetchWithAuth(url, options?): Promise<Response>             │
│    └─ Adds Authorization: Bearer <token> header                │
└───────────────────────────────────────────────────────────────┘
```

### `app/utils/middleware.ts`

```
┌───────────────────────────────────────────────────────────────┐
│  middleware.ts                                                  │
├───────────────────────────────────────────────────────────────┤
│  «type» AuthUser = {id: number}                                │
│                                                                │
│  «type» AuthHandler = (req: NextRequest, user: AuthUser)       │
│                        → Promise<NextResponse>                  │
├───────────────────────────────────────────────────────────────┤
│  + withAuth(handler: AuthHandler):                              │
│      (req: NextRequest) → Promise<NextResponse>                 │
│    │                                                           │
│    ├─ Extract Authorization header                             │
│    ├─ Decode Base64 → "userId:timestamp"                       │
│    ├─ Parse userId as number                                   │
│    └─ Pass {id: userId} to handler                             │
└───────────────────────────────────────────────────────────────┘
```

### `app/utils/roleUtils.ts`

```
┌───────────────────────────────────────────────────────────────┐
│  roleUtils.ts                                                  │
├───────────────────────────────────────────────────────────────┤
│  «type» UserRole = 'admin' | 'user'                            │
│                                                                │
│  + isAdmin(role: string): boolean                              │
│  + isRegularUser(role: string): boolean                        │
│  + hasAdminAccess(): boolean                                   │
│    └─ Checks localStorage for role === 'admin'                 │
│  + isAuthenticated(): boolean                                  │
│  + getCurrentUserData(): {id, name, email, role} | null        │
│  + getRoleLabel(role): string     (Thai labels)                │
│  + getRoleColor(role): string     (CSS color class)            │
└───────────────────────────────────────────────────────────────┘
```

### `app/utils/chatStorage.ts`

```
┌───────────────────────────────────────────────────────────────────┐
│  chatStorage.ts                                                    │
├───────────────────────────────────────────────────────────────────┤
│  «interface» ChatMessage {                                         │
│    id: string                                                      │
│    role: 'user' | 'assistant' | 'system'                           │
│    content: string                                                 │
│    timestamp: Date                                                 │
│    images?: string[]                                               │
│    charts?: any[]                                                  │
│    tables?: any[]                                                  │
│    codeBlocks?: Array<{code: string, language: string}>            │
│    planContent?: string                                            │
│  }                                                                 │
│                                                                    │
│  «interface» ChatSession {                                         │
│    id: string                                                      │
│    title: string                                                   │
│    preview: string                                                 │
│    messages: ChatMessage[]                                         │
│    createdAt: Date                                                 │
│    updatedAt: Date                                                 │
│  }                                                                 │
├───────────────────────────────────────────────────────────────────┤
│  STORAGE_KEY = 'chat_history'                                      │
├───────────────────────────────────────────────────────────────────┤
│  + generateSessionId(): string                                     │
│  + generateTitle(firstMessage): string                             │
│  + getChatSessions(): Promise<ChatSession[]>                       │
│  + getChatSession(id): Promise<ChatSession | null>                 │
│  + createChatSession(title, msgs): Promise<ChatSession>            │
│  + updateChatSession(id, updates): Promise<void>                   │
│  + deleteChatSession(id): Promise<void>                            │
│  + deleteChatSessions(ids): Promise<void>                          │
│  + addMessage(sessionId, msg): Promise<void>                       │
│  + searchSessions(query): Promise<ChatSession[]>                   │
│  + filterSessionsByDate(filter): Promise<ChatSession[]>            │
│  + renameChatSession(id, title): Promise<void>                     │
│                                                                    │
│  Internal:                                                         │
│  - isLoggedIn(): boolean                                           │
│  - getLocalSessions(): ChatSession[]                               │
│  - saveLocalSessions(sessions): void                               │
│  - fetchApiSessions(): Promise<ChatSession[]>                      │
│  - mergeSessionArrays(local, remote): ChatSession[]                │
└───────────────────────────────────────────────────────────────────┘
```

---

## 13. Library

### `lib/minio.ts`

```
┌───────────────────────────────────────────────────────────┐
│  lib/minio.ts                                              │
├───────────────────────────────────────────────────────────┤
│  + minioClient: Client                                     │
│    └─ new Client({endPoint, port, useSSL, accessKey,       │
│       secretKey}) from env vars                            │
│                                                            │
│  + MINIO_BUCKET: string                                    │
│    └─ process.env.MINIO_BUCKET || 'uploads'                │
│                                                            │
│  + ensureBucket(): Promise<void>                           │
│    └─ Create bucket if not exists                          │
│                                                            │
│  + normalizePrefix(path: string): string                   │
│    └─ Clean path: remove leading /, ensure trailing /      │
│                                                            │
│  + buildObjectName(path: string, name: string): string     │
│    └─ Combine normalized path + filename                   │
└───────────────────────────────────────────────────────────┘
```

---

## 14. Dependency Graph

### Component Import Tree

```
page.tsx
└── HomeClient.tsx
    ├── MobileHeader.tsx
    ├── Sidebar.tsx
    │   ├── LoginPopup.tsx
    │   │   └── utils/auth.ts
    │   ├── hooks/useChatHistory.ts
    │   │   └── utils/chatStorage.ts
    │   │       └── utils/auth.ts
    │   └── utils/roleUtils.ts
    │
    └── ChatInterface.tsx
        ├── chatMessage/MessageList.tsx
        │   ├── chatMessage/MessageContent.tsx
        │   │   ├── ui/Markdown.tsx
        │   │   │   ├── chatMessage/ChartRenderer.tsx
        │   │   │   ├── chatMessage/TableRenderer.tsx
        │   │   │   ├── chatMessage/CodeBlock.tsx
        │   │   │   └── chatMessage/MapRenderer.tsx
        │   │   └── ui/Typewriter.tsx
        │   ├── chatMessage/ChartRenderer.tsx
        │   ├── chatMessage/TableRenderer.tsx
        │   └── chatMessage/CodeBlock.tsx
        │
        ├── inputArea/ChatInputArea.tsx
        ├── chatMessage/ProjectPlan.tsx
        │   ├── chatMessage/ChartRenderer.tsx
        │   ├── chatMessage/TableRenderer.tsx
        │   └── chatMessage/MapRenderer.tsx
        │
        ├── auth/LoginPopup.tsx
        ├── hooks/useChatHistory.ts
        ├── utils/auth.ts
        ├── utils/chatStorage.ts
        └── prompt*.js (12 files)
```

### API Route Shared Dependencies

```
┌─────────────────────────────────────────────────────────────────┐
│  Shared across API routes (duplicated in each file):            │
│                                                                  │
│  ┌──────────────────────┐                                       │
│  │  new Pool({...})      │ ← Duplicated in 15 route files       │
│  │  (same config)        │                                       │
│  └──────────┬───────────┘                                       │
│             │                                                    │
│  ┌──────────▼───────────┐                                       │
│  │  ensureAdmin(userId)  │ ← Duplicated in 8 admin route files  │
│  │  (same logic)         │                                       │
│  └──────────────────────┘                                       │
│                                                                  │
│  Unique shared modules:                                          │
│  ┌──────────────────────┐    ┌──────────────────────────────┐   │
│  │  utils/middleware.ts  │    │  lib/minio.ts                │   │
│  │  withAuth()           │    │  minioClient, MINIO_BUCKET   │   │
│  │  Used by: 9 routes    │    │  Used by: files, folders,    │   │
│  └──────────────────────┘    │           apa routes          │   │
│                               └──────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```
