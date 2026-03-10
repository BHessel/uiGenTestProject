# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server with Turbopack
npm run build        # Production build
npm run lint         # ESLint
npm run test         # Vitest (all tests)
npm run setup        # Install deps + Prisma setup + DB migrations
npm run db:reset     # Reset database
```

Run a single test file:
```bash
npx vitest run src/components/chat/__tests__/ChatInterface.test.tsx
```

## Environment

- `ANTHROPIC_API_KEY` — Claude API access. If unset, a `MockLanguageModel` is used that generates deterministic placeholder components.
- `JWT_SECRET` — Defaults to `"development-secret-key"` if unset.

## Architecture

UIGen is a Next.js 15 (App Router) application that lets users generate and preview React components using Claude AI. The key abstraction is a **virtual file system** — all files live in memory, are serialized as JSON into SQLite, and never touch disk.

### Core Data Flow

1. **Chat** — User messages go through `ChatProvider` (`/src/lib/contexts/chat-context.tsx`) → `POST /api/chat` → Claude via Vercel AI SDK. Claude responds with structured **tool calls** (not raw code).
2. **Tool Execution** — `FileSystemProvider` (`/src/lib/contexts/file-system-context.tsx`) handles tool results and applies them to the in-memory `VirtualFileSystem` (`/src/lib/file-system.ts`).
3. **Preview** — `PreviewFrame` (`/src/components/preview/PreviewFrame.tsx`) reads files from the virtual filesystem, runs JSX through Babel Standalone (`/src/lib/transform/jsx-transformer.ts`), builds an ESM import map (local files → blob URLs, dependencies → esm.sh CDN), and injects the result into a sandboxed iframe.
4. **Persistence** — If authenticated, project state (serialized chat messages + serialized filesystem) is written to SQLite via Prisma after each AI response.

### AI Tools

Claude uses two tools defined in `/src/lib/tools/`:
- `str_replace_editor` — Create or edit files via string replacement
- `file_manager` — Rename or delete files

These are registered in `/src/app/api/chat/route.ts` and their results are routed back to `FileSystemProvider.handleToolCall()`.

### Virtual File System

`VirtualFileSystem` in `/src/lib/file-system.ts` is a plain in-memory tree. It is the single source of truth for all generated files and is passed as context to Claude on every request so it can see existing code before editing.

### Authentication

JWT sessions via `jose` stored in httpOnly cookies. `/src/middleware.ts` protects API routes. Server actions in `/src/actions/` handle sign-up, sign-in, sign-out, and project CRUD. Anonymous users can generate without signing in; their work is only persisted in React context (not the database).

### Key Path Aliases

`@/*` maps to `./src/*` (configured in `tsconfig.json`).

### Database

The schema is defined in `prisma/schema.prisma` — refer to it for data structure. Two models:
- `User` — id, email, password (bcrypt), timestamps
- `Project` — id, name, userId (optional), `messages` (JSON string), `data` (JSON string), timestamps

`userId` is nullable so projects can exist without an owner (anonymous sessions).

### Conventions

- Entry point for generated apps is `/App.jsx` (or `.tsx`).
- Generated components use Tailwind CSS v4 for styling.
- AI system prompt is in `/src/lib/prompts/generation.tsx`.
- Prisma client is a singleton in `/src/lib/prisma.ts`.
- `project.messages` and `project.data` are stored as JSON strings in SQLite.
- Use comments sparingly — only for genuinely complex logic.
