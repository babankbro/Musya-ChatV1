# Changelog: Markdown Rendering in Chat

## Summary

Ported the full markdown rendering system from the **Chat-** (old) project to **ChatV1** (new), replacing a broken `react-markdown` approach with the proven `markdown-to-jsx` + custom component override pattern.

## Problem

The new ChatV1 project switched to `react-markdown` for rendering AI responses, but:
- Markdown tables (`| col | col |`) rendered as raw text
- Code blocks showed as plain text without syntax highlighting
- Charts and tables from `json:chart` / `json:table` blocks were not extracted or rendered
- No structured data extraction pipeline for AI responses

## Solution

Reverted to the Chat- architecture which uses:
1. **`markdown-to-jsx`** with custom component overrides (`<ChartAI>`, `<TableAI>`, `<CodeBlockAI>`)
2. **Placeholder-based extraction** — AI responses containing `` ```json:chart``` `` blocks are parsed, extracted into data arrays, and replaced with `<ChartAI index="N" />` tags
3. **Full Chart.js integration** with normalization, gradient fills, and image export
4. **Prism.js syntax highlighting** for code blocks via CDN

## Files Changed

| File | Action | Description |
|------|--------|-------------|
| `app/components/ui/Markdown.tsx` | Rewritten | Back to `markdown-to-jsx` with `ChartAI`, `TableAI`, `CodeBlockAI` overrides + AI output sanitization |
| `app/components/chat/chatMessage/CodeBlock.tsx` | **New** | Dedicated code block component with Prism.js highlighting |
| `app/components/chat/chatMessage/ChartRenderer.tsx` | Replaced | Full 280-line version with `normalizeChartData()`, Chart.js rendering, line gradients, export-to-image |
| `app/components/chat/chatMessage/TableRenderer.tsx` | Replaced | Full 150-line version with object→array conversion, header normalization, empty cell filtering |
| `app/components/chat/chatMessage/MessageContent.tsx` | **New** | Wrapper component handling user vs assistant rendering, Typewriter animation, data array passthrough |
| `app/components/chat/chatMessage/MessageList.tsx` | Updated | Uses `MessageContent`, passes `charts`/`tables`/`maps`/`codeBlocks`, supports `isNewMessage` flag |
| `app/components/chat/hooks/usePostProcess.ts` | Rewritten | Unified `processContent()` function extracting charts, tables, maps, code blocks + shape detection for plain JSON |
| `app/components/chat/ChatInterface.tsx` | Updated | Uses new `processContent()` instead of individual extract functions |
| `next.config.ts` | Cleaned | Removed unnecessary `transpilePackages` |

## Extraction Pipeline

AI response text goes through this pipeline in `usePostProcess.processContent()`:

1. **`json:chart`** / **`json:chart-ai`** → parsed, stored in `charts[]`, replaced with `<ChartAI index="N" />`
2. **`json:table`** / **`json:table-ai`** → parsed, stored in `tables[]`, replaced with `<TableAI index="N" />`
3. **`json:map`** / **`json:map-ai`** → parsed, stored in `maps[]`, replaced with `<MapAI index="N" />`
4. **Plain `json`** → auto-detected by shape (chart has `labels`+`datasets`, table has `rows`/`data`, map has `points`)
5. **Remaining code blocks** → stored in `codeBlocks[]`, replaced with `<CodeBlockAI index="N" />`
6. **Follow-ups** and **plan content** extracted last

## CDN Dependencies (in `layout.tsx`)

Already present from initial setup:
- Chart.js 4.4.0
- chartjs-plugin-datalabels 2.2.0
- Prism.js 1.29.0 (with JS, Python, JSON language support + autoloader)

## Date

2026-04-05
