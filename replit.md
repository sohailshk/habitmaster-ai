# HabitX-Prime

## Overview

HabitX-Prime is a science-based habit tracking application that helps users build better habits through proven behavioral change principles. The application combines identity-based habit formation, tiny habits methodology, AI coaching, and comprehensive tracking features to support sustainable behavior change.

**Core Purpose**: Transform user identity through systematic habit building, leveraging behavioral science principles like habit stacking, implementation intentions, and the cue-routine-reward loop.

**Key Features**:
- Identity anchor system (define who you want to become)
- Tiny habits framework (start small, scale gradually)
- Habit stacking and synergy analysis
- AI-powered coaching insights
- Financial habit tracking with compound interest projections
- Achievement system and streak tracking
- Smart reminders based on completion patterns
- Weekly reviews and reflections

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18+ with TypeScript, built using Vite

**UI Component System**: 
- Radix UI primitives for accessible, unstyled components
- Shadcn/ui component library (New York style variant)
- Tailwind CSS for styling with custom design tokens
- Class Variance Authority (CVA) for component variants

**Design System**:
- Typography: Inter (UI), Instrument Sans (headings), JetBrains Mono (metrics)
- Spacing: 4px base unit system
- Color system: HSL-based with CSS custom properties for theming
- Cognitive load reduction principles (Hick's Law, Miller's Law)
- Progressive disclosure pattern for complex features

**State Management**:
- TanStack Query (React Query) for server state
- No global client state library (relies on server state + local component state)
- Query client configured with infinite stale time and disabled auto-refetch

**Routing**: Wouter (lightweight client-side routing)

**Data Visualization**: Recharts for analytics charts and graphs

### Backend Architecture

**Runtime**: Node.js with TypeScript (ESNext modules)

**Framework**: Express.js for HTTP server and API routing

**Database ORM**: Drizzle ORM
- Schema-first approach with TypeScript
- Zod integration for runtime validation
- Migration system via drizzle-kit

**Database**: PostgreSQL (via Neon serverless driver)
- Connection pooling with @neondatabase/serverless
- WebSocket support for serverless environments

**API Design**:
- RESTful endpoints under `/api/*` prefix
- JSON request/response bodies
- Raw body preservation for potential webhook verification
- Session-based approach (connect-pg-simple for PostgreSQL session store)

**Development/Production Split**:
- Dev mode: Vite middleware integration for HMR
- Production: Pre-built static assets served from Express

### Data Models

**Core Entities**:

1. **Identity Anchors** - User identity statements ("I am someone who...")
   - Active flag to track current identity focus
   - Multiple identities supported

2. **Habits** - Comprehensive habit tracking with behavioral framework
   - Tiny Habits: Three difficulty levels (tiny → medium → full)
   - Habit Loop: Cue type, cue details, routine, reward
   - Implementation Intentions: If-Then planning
   - Habit Stacking: Reference to anchor habit
   - Category, difficulty, weekly goals
   - Financial tracking (amount, frequency)
   - Environment design (friction reduction strategies)

3. **Habit Completions** - Event log of habit executions
   - Timestamp, partial completion flag, notes
   - Linked to specific habit

4. **Reminders** - Time-based notifications
   - Time, days of week, active status
   - Per-habit configuration

5. **AI Coaching Sessions** - Conversation history with AI coach
   - Prompt, response, related habit IDs
   - Persistent coaching context

6. **Reflections** - User journaling (daily/weekly)
   - Type-based categorization
   - Content storage

7. **Relapse Recovery** - Shame-free recovery tracking
   - Linked to habit, cause analysis, recovery plan, lessons learned

8. **Achievements** - Gamification system
   - Name, description, requirement, unlock criteria

9. **Habit Templates** - Pre-configured habit blueprints
   - All habit fields as templates for quick creation

10. **Shared Progress** - Social accountability features
    - Share token for public viewing
    - Linked to specific habit

**Schema Patterns**:
- UUID primary keys (generated via `gen_random_uuid()`)
- JSONB for flexible cue details storage
- Timestamps for audit trails
- Drizzle-Zod schemas for validation

### External Dependencies

**AI Integration**:
- OpenAI API (GPT-5 model as of August 2025)
- Behavioral science-based coaching prompts
- Context-aware responses using habit and completion data
- Graceful degradation when API key unavailable

**Database**:
- Neon Serverless PostgreSQL
- DATABASE_URL environment variable required
- WebSocket connections via ws library

**Session Management**:
- connect-pg-simple for PostgreSQL-backed sessions
- Express session middleware (configuration not shown but implied)

**Development Tools**:
- Replit-specific plugins (cartographer, dev banner, runtime error overlay)
- Environment-aware plugin loading

**Font Delivery**:
- Google Fonts CDN (Inter, Instrument Sans, JetBrains Mono)
- Preconnect optimization for performance

**Build Tools**:
- Vite for frontend bundling and dev server
- esbuild for backend production bundling
- PostCSS with Tailwind and Autoprefixer
- TSX for TypeScript execution in development

**Deployment**:
- Production build outputs to `dist/` directory
- Static assets in `dist/public`
- Single compiled backend file `dist/index.js`
- Environment-based configuration (NODE_ENV)