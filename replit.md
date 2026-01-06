# Tennis Club Management App

## Overview

A comprehensive tennis club management system built for efficient club operations. The application handles member management, court booking, payment tracking, and club settings. The interface is designed with a Korean language UI, following Material Design 3 principles with a clean, professional dashboard layout inspired by Linear and Notion.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state caching and synchronization
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens for theming (light/dark mode support)
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **API Pattern**: RESTful API endpoints under `/api/*` prefix
- **Build System**: Vite for frontend, esbuild for server bundling
- **Development**: Hot module replacement via Vite dev server proxied through Express

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Definition**: Shared schema in `shared/schema.ts` using Drizzle table definitions
- **Validation**: Zod schemas generated from Drizzle schemas via `drizzle-zod`
- **Current Storage**: PostgreSQL database via `DatabaseStorage` class - data persists across server restarts and deployments

### Project Structure
```
├── client/           # React frontend
│   └── src/
│       ├── components/  # UI components (shadcn/ui)
│       ├── pages/       # Route pages
│       ├── hooks/       # Custom React hooks
│       └── lib/         # Utilities and query client
├── server/           # Express backend
│   ├── routes.ts     # API route definitions
│   ├── storage.ts    # Data storage interface
│   └── static.ts     # Static file serving
├── shared/           # Shared types and schemas
│   └── schema.ts     # Drizzle schema definitions
└── migrations/       # Database migrations (Drizzle Kit)
```

### Key Design Decisions
1. **Monorepo Structure**: Client and server code colocated with shared types for type safety across the stack
2. **Interface-based Storage**: `IStorage` interface allows swapping between in-memory and database implementations
3. **Schema-first Validation**: Drizzle schemas serve as single source of truth, with Zod schemas derived automatically
4. **Component Architecture**: shadcn/ui provides unstyled, accessible components that are copied into the project for full customization

## External Dependencies

### Database
- **PostgreSQL**: Primary database (configured via `DATABASE_URL` environment variable)
- **Drizzle Kit**: Database migration and schema push tool (`npm run db:push`)

### UI/UX Libraries
- **Radix UI**: Headless UI primitives for accessibility
- **Lucide React**: Icon library
- **Embla Carousel**: Carousel component
- **date-fns**: Date manipulation utilities
- **CMDK**: Command palette component

### Development Tools
- **Vite**: Frontend build tool with HMR
- **TypeScript**: Type checking across full stack
- **Tailwind CSS**: Utility-first CSS framework

### Runtime Dependencies
- **Express**: Web server framework
- **connect-pg-simple**: PostgreSQL session store (available for auth implementation)
- **nanoid**: Unique ID generation

## Recent Changes

### January 2026
- **Backup/Restore Feature**: Added admin-only data backup and restore functionality
  - Export all club data (members, payments, courts, bookings, tournaments, monthly meetings) as JSON file
  - Import backup file with validation and confirmation dialog
  - API endpoints: GET /api/admin/backup, POST /api/admin/restore
  - UI in settings page with backup download button and file upload for restore
- **Dialog Closing Fix**: Resolved issue where form dialogs (member, booking, payment, court) were not closing after successful submission
  - Fixed by calling `onOpenChange(false)` BEFORE cache invalidation and toast in mutation `onSuccess` handlers
  - Added `useEffect` hooks to reset forms when dialogs open, using `getDefaultValues()` helper functions
  - Applied consistently across all CRUD dialogs in members.tsx, courts.tsx, payments.tsx, and settings.tsx

### Current State
- All CRUD operations working (create, read, update, delete)
- Dashboard displays live stats, today's schedule, and recent members
- Court booking with weekly calendar view and time slot grid
- Payment tracking with filtering and statistics
- Settings page for club information and court management
- **Data backup/restore in admin settings**
- Dark mode toggle functional
- **PostgreSQL database for permanent data storage** - data persists across restarts/deployments
- PWA installable with custom tennis ball icon