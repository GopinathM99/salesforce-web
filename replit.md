# Overview

This is a comprehensive Salesforce Interview Prep web application built with a modern full-stack architecture. The platform provides an interactive learning environment for Salesforce professionals preparing for interviews, featuring Q&A practice sessions, coding challenges, progress tracking, and gamification elements. The application serves as a personalized learning platform where users can practice questions across different Salesforce topics (Apex, LWC, SOQL, Security), attempt coding challenges, track their progress, and earn achievements.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built using React with TypeScript and follows a component-based architecture. It uses Vite as the build tool and development server for fast hot module replacement. The UI framework is based on shadcn/ui components with Radix UI primitives, styled using Tailwind CSS with CSS custom properties for theming. The application uses Wouter for client-side routing and TanStack Query for server state management. The component structure includes reusable UI components, page components for different routes, and custom hooks for authentication and state management.

## Backend Architecture
The backend follows a REST API architecture built with Express.js and TypeScript. It implements a modular structure with separate layers for routing, storage operations, and database interactions. The API endpoints are organized around resources (questions, challenges, attempts, users) with full CRUD operations. The backend includes comprehensive error handling, request logging middleware, and authentication integration.

## Authentication System
User authentication is handled through Replit's OpenID Connect (OIDC) authentication system using Passport.js strategy. The system manages user sessions with PostgreSQL session storage, implements role-based access control (user/admin), and provides secure cookie-based session management. Authentication state is managed on the frontend through React Query with automatic token refresh and unauthorized request handling.

## Database Design
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The schema includes comprehensive tables for users, questions, coding challenges, user attempts, bookmarks, achievements, progress tracking, and session storage. The database design supports complex relationships between entities and includes proper indexing for performance optimization.

## Data Layer
The storage layer implements a comprehensive interface pattern with methods for all CRUD operations across different entities. It includes advanced filtering capabilities, pagination support, search functionality, and aggregation queries for statistics and leaderboards. The data access layer provides type-safe operations and handles complex queries for progress tracking and analytics.

## UI Component System
The frontend uses a design system based on shadcn/ui components, providing consistent styling and behavior across the application. Components are built with accessibility in mind using Radix UI primitives and include comprehensive form handling with react-hook-form and Zod validation. The system supports both light and dark themes with CSS custom properties.

## Code Execution Environment
The application includes an integrated Monaco Code Editor for coding challenges, supporting syntax highlighting for Apex and other Salesforce languages. While test execution is currently simulated, the architecture supports future integration with actual code execution environments.

# External Dependencies

## Database Services
- **Neon Database**: PostgreSQL database hosting with connection pooling support
- **@neondatabase/serverless**: Serverless-compatible PostgreSQL client for database connections

## Authentication Provider
- **Replit Authentication**: OpenID Connect authentication provider for user identity management
- Session storage managed through PostgreSQL with connect-pg-simple

## UI Component Libraries
- **Radix UI**: Comprehensive set of low-level UI primitives for building accessible components
- **shadcn/ui**: Pre-built component library based on Radix UI with Tailwind CSS styling
- **Lucide React**: Icon library providing consistent iconography throughout the application

## Development Tools
- **Drizzle ORM**: Type-safe database toolkit with schema management and migrations
- **Drizzle Kit**: Database migration and schema management tools
- **Vite**: Fast build tool and development server with hot module replacement
- **TanStack Query**: Server state management for data fetching, caching, and synchronization

## Code Editor Integration
- **Monaco Editor**: Web-based code editor loaded dynamically from CDN for coding challenges
- Supports syntax highlighting and code completion for multiple programming languages

## Styling and Theme System
- **Tailwind CSS**: Utility-first CSS framework for styling
- **CSS Custom Properties**: Theme system supporting light/dark modes
- **Class Variance Authority**: Utility for creating variant-based component APIs

## Form Management
- **React Hook Form**: Performant form library with minimal re-renders
- **Zod**: TypeScript-first schema validation for form validation and API data validation
- **@hookform/resolvers**: Integration between React Hook Form and Zod validation