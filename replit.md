# FitTrack Pro - Fitness Tracking Application

## Overview

FitTrack Pro is a comprehensive fitness tracking web application designed to help users monitor their workout routines, meal plans, body measurements, and progress over time. The application provides an intuitive interface for logging exercises, tracking nutritional intake, and visualizing fitness progress through photos and data metrics.

The app follows a modern fitness app aesthetic inspired by Nike Training Club, Strong, and Strava, emphasizing motivation through bold typography, clean data presentation, and athletic energy in the visual design.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- **Framework:** React 18 with TypeScript
- **Routing:** Wouter (lightweight routing library)
- **State Management:** TanStack Query (React Query) for server state
- **UI Components:** Radix UI primitives with custom shadcn/ui components
- **Styling:** Tailwind CSS with custom design tokens
- **Build Tool:** Vite

**Design System:**
- Uses a comprehensive Tailwind-based design system with custom CSS variables for theming
- Supports light/dark mode through CSS custom properties
- Component library built on Radix UI primitives for accessibility
- Custom design tokens for colors, spacing, typography, and shadows
- Athletic, bold typography using Inter/Poppins fonts (700-800 weight for headings)

**Client Structure:**
- `/client/src/pages/` - Route-level page components (Profile, Workouts, Meals, Progress)
- `/client/src/components/` - Reusable UI components (workout cards, stat cards, photo galleries)
- `/client/src/components/ui/` - Base shadcn/ui component library
- `/client/src/hooks/` - Custom React hooks (mobile detection, toast notifications)
- `/client/src/lib/` - Utility functions and query client configuration

**State Management Approach:**
- TanStack Query handles all server state with automatic caching and refetching
- No global client state management (Redux/Zustand) - relies on React Query cache
- Query keys follow REST convention: `["/api/resource", id?]`
- Optimistic updates not currently implemented but could be added via mutations

### Backend Architecture

**Technology Stack:**
- **Runtime:** Node.js with TypeScript
- **Framework:** Express.js
- **ORM:** Drizzle ORM
- **Database:** PostgreSQL (via Neon serverless)
- **Session Storage:** Connect-pg-simple (PostgreSQL session store)

**API Design:**
- RESTful API endpoints under `/api/` prefix
- Standard HTTP methods (GET, POST, PATCH, DELETE)
- JSON request/response format
- Currently uses simple "default-user" pattern (single-user system)

**Server Structure:**
- `/server/index.ts` - Express app initialization and middleware setup
- `/server/routes.ts` - API route definitions and handlers
- `/server/storage.ts` - Data access layer interface (currently in-memory mock)
- `/server/static.ts` - Static file serving for production builds
- `/server/vite.ts` - Vite dev server integration for development

**Data Access Pattern:**
- Storage interface pattern separates business logic from data implementation
- Current implementation appears to be in-memory/mock (based on interface definition)
- Designed to be replaced with actual Drizzle ORM database calls
- Transaction support would need to be added for multi-step operations

### Database Schema

**Core Entities:**

1. **Users** - User profiles with fitness goals and basic stats
   - Fields: username, name, email, avatar, bio, goal, current/target weight, height, age, streak

2. **Measurements** - Time-series body measurement data
   - Fields: weight, chest, waist, hips, biceps, thighs, body fat percentage
   - Linked to user and date

3. **Photos** - Progress photo tracking
   - Fields: url, date, caption
   - Enables visual progress comparison

4. **Workouts** - Workout template definitions
   - Fields: name, description, category, difficulty, duration, exercise count

5. **Exercises** - Individual exercises within workouts
   - Fields: workout ID, name, muscle group, sets, reps, rest time, notes

6. **Workout Sessions** - User workout execution records
   - Fields: user ID, workout ID, status, start/end time, notes

7. **Exercise Logs** - Individual set performance tracking
   - Fields: session ID, exercise ID, set number, weight, reps, completed status

8. **Meal Plans** - Nutritional plan templates
   - Fields: name, description, macros (calories, protein, carbs, fat), active status

9. **Meals** - Individual meals within plans
   - Fields: meal plan ID, type (breakfast/lunch/dinner/snack), name, macros

10. **User Workout Plans** - Active workout plan assignments
    - Links users to their current workout routines

**Database Configuration:**
- PostgreSQL dialect configured via Drizzle Kit
- Migrations stored in `/migrations` directory
- Connection via `DATABASE_URL` environment variable
- Uses Neon serverless driver for serverless-friendly connections

### Build & Deployment

**Development Mode:**
- Vite dev server with HMR (Hot Module Replacement)
- Server-side rendering fallback through Express
- Development-only Replit plugins (cartographer, dev banner)
- TypeScript compilation on-the-fly via tsx

**Production Build:**
- Client: Vite builds to `/dist/public`
- Server: esbuild bundles server code to `/dist/index.cjs`
- Selected dependencies bundled (allowlist) to reduce syscalls for faster cold starts
- Static file serving from build directory

**Build Optimization:**
- Server dependencies selectively bundled vs externalized
- Bundled deps include: Drizzle, database drivers, authentication libraries
- Reduces file system operations for improved cold start performance

## External Dependencies

### UI & Component Libraries
- **Radix UI** - Headless UI primitives for accessibility (dialogs, dropdowns, tooltips, etc.)
- **shadcn/ui** - Pre-built component library built on Radix
- **Lucide React** - Icon library
- **Tailwind CSS** - Utility-first CSS framework
- **class-variance-authority** - Component variant management
- **cmdk** - Command palette component

### Data & State Management
- **TanStack Query** - Server state management and caching
- **React Hook Form** - Form state and validation
- **Zod** - Schema validation
- **@hookform/resolvers** - Zod integration with React Hook Form

### Backend Infrastructure
- **Express.js** - Web server framework
- **Drizzle ORM** - Type-safe ORM
- **@neondatabase/serverless** - Serverless PostgreSQL driver
- **connect-pg-simple** - PostgreSQL session store
- **drizzle-zod** - Generate Zod schemas from Drizzle tables

### Development Tools
- **Vite** - Build tool and dev server
- **TypeScript** - Type safety
- **tsx** - TypeScript execution
- **esbuild** - Fast JavaScript bundler
- **Replit plugins** - Development experience enhancements

### Date & Utilities
- **date-fns** - Date manipulation
- **nanoid** - Unique ID generation
- **wouter** - Lightweight routing

### Additional Integration Points
The package.json indicates potential for:
- **Stripe** - Payment processing (not currently implemented)
- **Nodemailer** - Email functionality (not currently implemented)
- **Passport** - Authentication (not currently implemented)
- **OpenAI/Google Generative AI** - AI features (not currently implemented)
- **multer** - File uploads (for photo uploads)