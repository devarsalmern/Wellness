# Wellness - AI Health & Weight Management App

## Overview

A mobile-first health and weight management application that helps users safely lose, gain, or maintain weight through personalized AI-powered meal planning, workout routines, and 24/7 AI coaching. The app calculates BMI, BMR, and daily calorie needs based on user profiles, then generates customized nutrition and fitness plans.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight alternative to React Router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Build Tool**: Vite with custom plugins for Replit integration
- **Design Pattern**: Mobile-first responsive design with desktop sidebar navigation

The frontend follows a pages-based structure with shared hooks for data fetching. Key features include:
- Onboarding flow for user profile creation
- Dashboard with daily tracking (calories, water, steps)
- AI-generated meal plans with weekly view
- Workout library with completion tracking
- AI chat assistant for health guidance
- Progress tracking with charts (Recharts)

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful endpoints under `/api/*`
- **Build**: Custom esbuild script for production bundling

The server uses a modular integration pattern with dedicated folders under `server/replit_integrations/` for:
- Authentication (Replit Auth with OIDC)
- Chat (OpenAI-powered conversations)
- Image generation
- Batch processing utilities

### Data Storage
- **Database**: PostgreSQL via Drizzle ORM
- **Schema Location**: `shared/schema.ts`
- **Migrations**: Drizzle Kit with `db:push` command

Core tables:
- `users` / `sessions` - Authentication (mandatory for Replit Auth)
- `user_profiles` - Health metrics, goals, preferences
- `meal_plans` - AI-generated daily/weekly nutrition plans
- `workouts` - Exercise routines with exercises JSON
- `progress_logs` - Weight and measurement history
- `daily_logs` - Daily calorie, water, steps tracking
- `conversations` / `messages` - AI chat history

### Authentication
- **Provider**: Replit Auth via OpenID Connect
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **Middleware**: `isAuthenticated` guard for protected routes

### Shared Code
The `shared/` directory contains code used by both frontend and backend:
- `schema.ts` - Drizzle table definitions and Zod schemas
- `routes.ts` - API route definitions with type-safe contracts
- `models/` - Auth and chat model exports

## External Dependencies

### AI Services
- **OpenAI API** (via Replit AI Integrations) - Powers the chat assistant and meal plan generation
- Uses environment variables: `AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL`

### Database
- **PostgreSQL** - Primary data store
- Connection via `DATABASE_URL` environment variable
- Drizzle ORM for type-safe queries

### Authentication
- **Replit Auth** - OIDC-based authentication
- Requires `ISSUER_URL`, `REPL_ID`, `SESSION_SECRET` environment variables

### Key NPM Packages
- `drizzle-orm` / `drizzle-kit` - Database ORM and migrations
- `@tanstack/react-query` - Data fetching and caching
- `openai` - AI API client
- `express-session` / `connect-pg-simple` - Session management
- `passport` - Authentication middleware
- `recharts` - Data visualization for progress tracking
- `date-fns` - Date manipulation
- `zod` - Runtime type validation