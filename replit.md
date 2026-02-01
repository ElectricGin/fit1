# fit1 - AI-Powered Fitness Companion App

## Overview

fit1 is an inclusive, AI-powered fitness companion application that uses computer vision to analyze user-submitted body photos for objective feedback on physique, posture, muscle balance, and progress tracking over time. The app provides personalized workout plans, nutrition tracking through conversational AI, and a skill tree system for progressive exercise development.

The application targets users of any age (teenager to elderly) with any fitness level or goal, offering adaptive programming with safety guardrails including age-based modifications and low-impact alternatives.

## Recent Changes (February 2026)

- **Visual Skill Tree Redesign**: Transformed skill tree from grid layout to visual tree structure
  - SVG-based tree visualization with connecting lines between parent/child nodes
  - Circular skill nodes with category icons and status indicators (locked/unlocked/completed)
  - Color-coded borders: Fuchsia for fundamental skills, Lime for target skills, Primary for completed
  - XP progress ring around nodes showing completion percentage
  - Dynamic position calculation for nodes without explicit coordinates
- **Progression Path Component**: Shows skill evolution from base skills through current to target skills
  - Visual breadcrumb trail of skill prerequisites and dependencies
  - Click any node in the path to view its details
- **Enhanced Skill Details Sheet**: Slide-out panel with comprehensive exercise information
  - Step-by-step exercise instructions and form tips
  - Target muscle groups display
  - Difficulty level indicator
  - Integrated "Add to Calendar" scheduling

### Previous Changes (January 2026)

- **Add to Calendar Feature**: Users can now schedule exercises from the Skill Tree directly to their calendar
  - Click on any unlocked skill, then "Add to Calendar" to schedule it for a specific date
  - Completing a scheduled workout awards 25 XP to that skill's progress
  - Workouts linked to skills have `skillNodeId` and `xpReward` fields for tracking
- **Skill Tree XP Progression**: Completing workouts now awards 25 XP per exercise to the corresponding skill tree node
  - Skills are automatically marked as completed when XP reaches the required amount
  - Child skills unlock when parent skills are completed
- Added POST /api/skill-tree/:nodeId/schedule endpoint for scheduling skill exercises to calendar
- Added POST /api/workouts/schedule endpoint for creating workouts via API
- Added path-based GET /api/workouts/schedule/:startDate/:endDate for calendar date ranges
- Implemented full feature set: Auth, Onboarding, Dashboard, AI Chat, Body Scan, Skill Tree, Calendar, Nutrition, Progress, Settings
- Added Zod validation to all mutating API routes for data integrity
- Seeded database with 23 exercises and 23 skill tree nodes across 5 categories (strength, cardio, mobility, flexibility, balance)
- Enhanced session security: SESSION_SECRET required in production
- Added 5MB file size limits for body scan photo uploads
- Implemented streaming AI chat responses for natural conversation flow

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state, React Context for auth
- **Styling**: Tailwind CSS with CSS variables for theming (dark/light mode support)
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Build Tool**: Vite with custom plugins for Replit integration

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **API Style**: RESTful JSON APIs with session-based authentication
- **File Uploads**: Multer for handling body scan photo uploads (5MB limit per file)
- **Session Management**: express-session with connect-pg-simple for PostgreSQL session storage

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Key Tables**: users, profiles, bodyScans, exercises, skillTreeNodes, userSkillProgress, workoutSchedules, nutritionLogs, conversations, messages, weightLogs
- **Migrations**: Drizzle Kit with migrations output to `./migrations`

### Authentication
- **Method**: Username/password with bcrypt password hashing
- **Session**: Server-side sessions stored in PostgreSQL
- **Auth Flow**: Login creates session → session ID in cookie → middleware checks session for protected routes

### AI Integration
- **Provider**: OpenAI via Replit AI Integrations
- **Environment Variables**: `AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL`
- **Use Cases**: 
  - Body scan photo analysis for physique feedback
  - Conversational AI coach for workout/nutrition guidance
  - Natural language meal logging with calorie/macro estimation
  - Image generation capabilities (gpt-image-1 model)
  - Voice chat with speech-to-text and text-to-speech

### Replit Integrations
The `server/replit_integrations/` directory contains pre-built modules:
- **audio/**: Voice chat with PCM16 streaming, speech-to-text, text-to-speech
- **chat/**: Conversation storage and OpenAI chat completion routes
- **image/**: Image generation and editing with gpt-image-1
- **batch/**: Rate-limited batch processing utilities for LLM operations

### Project Structure
```
client/           # React frontend (Vite)
  src/
    components/   # UI components (shadcn/ui)
    pages/        # Route pages
    lib/          # Utilities, auth context, query client
    hooks/        # Custom React hooks
server/           # Express backend
  routes.ts       # API route definitions
  storage.ts      # Database access layer
  seed.ts         # Initial exercise/skill tree data
shared/           # Shared types and schema
  schema.ts       # Drizzle table definitions
```

### Key Design Patterns
- **Storage Interface**: `IStorage` in `server/storage.ts` abstracts all database operations
- **API Request Helper**: `apiRequest()` in `client/src/lib/queryClient.ts` handles fetch with auth
- **Auth Context**: Provides user/profile state and login/logout/register functions app-wide
- **Form Validation**: Zod schemas with react-hook-form and drizzle-zod for shared validation

## External Dependencies

### Database
- **PostgreSQL**: Primary database (connection via `DATABASE_URL` environment variable)
- **Drizzle ORM**: Type-safe query builder and schema management

### AI Services
- **OpenAI API** (via Replit AI Integrations): GPT models for chat, image analysis, and generation
- **Required Environment Variables**:
  - `AI_INTEGRATIONS_OPENAI_API_KEY`
  - `AI_INTEGRATIONS_OPENAI_BASE_URL`

### Authentication & Sessions
- **bcrypt**: Password hashing
- **express-session**: Session management
- **connect-pg-simple**: PostgreSQL session store

### Audio Processing
- **ffmpeg**: Required for audio format conversion in voice chat features (WebM to WAV)

### Key NPM Packages
- **@tanstack/react-query**: Server state management
- **react-hook-form**: Form handling with Zod validation
- **recharts**: Data visualization for progress tracking
- **date-fns**: Date manipulation
- **multer**: File upload handling
- **p-limit/p-retry**: Rate limiting and retry logic for batch AI operations