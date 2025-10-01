# Appt - TanStack Application Instructions

## Project Architecture

Appt is a modern web application built with TanStack libraries, featuring:

- **TanStack Router** for file-based routing (`app/routes/`)
- **TanStack Query** for data fetching/caching
- **Drizzle ORM** with Postgres for database interactions
- **Better Auth** for authentication and user management
- **ElectricSQL** for real-time database syncing
- **Shadcn/UI** for component library and styling with Tailwind CSS
- **Vite** for build tooling

## Key Workflows

### Development

```bash
# Start development server
pnpm dev

# Build for production
pnpm build

# Serve production build
pnpm start

# Format code with Biome
pnpm format

# Lint code with Biome
pnpm lint
```

### Database Operations

```bash
# Generate database migrations
pnpm db:generate

# Push schema to database
pnpm db:push

# Run database migrations
pnpm db:migrate

# Open Drizzle Studio UI
pnpm db:studio
```

## Core Components & Patterns

### Routing

Routes are defined in `app/routes/` following TanStack Router's file-based convention:

- `__root.tsx` - Root layout component that wraps all routes
- `index.tsx` - Home page route
- Nested routes follow directory structure (`user/[id].tsx`)

Example route definition:

```tsx
// app/routes/demo.example.tsx
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/demo/example')({
  component: ExampleComponent,
});

function ExampleComponent() {
  // ...
}
```

### Authentication

Authentication uses Better Auth with Drizzle adapter:

- Client auth operations in `app/lib/client/auth.ts`
- Server auth setup in `app/lib/server/auth.ts`
- Auth schema defined in `app/db/schema/auth-schema.ts`

User flows:

- Email/password authentication
- Social providers
- Organization-based multi-tenancy

### Database Structure

- Database connection configured in `app/db/index.ts`
- Schema definitions in `app/db/schema/`
- Multi-tenant support via `tenantTable` utility

### TanstackDB and ElectricSQL Integration

Real-time data syncing with Tanstack DB and ElectricSQL:

- ElectricSQL running via podman-compose with Postgres
- Syncs data from Postgres to client-side using collections and shapes
- Connection URL: `postgresql://postgres:password@postgres:5432/electric?sslmode=disable`

Example usage:

```tsx
import { createCollection } from '@tanstack/react-db';
import { electricCollectionOptions } from '@tanstack/electric-db-collection';

const todosCollection = createCollection(
  electricCollectionOptions({
    shapeOptions: {
      url: '/api/sync/todos',
    },
    getKey: item => item.id,
  })
);
```

### UI Components

Shadcn UI components available in `app/components/ui/`:

```bash
# Add new shadcn components
pnpx shadcn@latest add [component-name]
```

## Demo Content

Files prefixed with `demo.` demonstrate key patterns but can be safely removed.
Examples include:

- `demo.db-chat.tsx` - Database-backed chat implementation
- `demo.tanstack-query.tsx` - TanStack Query usage examples
- `demo.mcp-todos.tsx` - Model Context Protocol implementation

## Common Patterns

1. **API Routes**:

   - Created in `app/routes/api.*` using `createServerFileRoute`
   - Support HTTP methods via the `methods` object

2. **Data Fetching**:

   - Use TanStack Query hooks for client data fetching
   - Use route loaders for server-rendered data

3. **Form Handling**:

   - TanStack Form with Zod validation (see `demo.form.*.tsx`)

4. **Auth Protected Routes**:
   - Use Better Auth middleware or `auth()` checks in loaders/actions
