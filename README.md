# Todo List Application

A modern, full-stack todo list application built with Next.js 16, TiDB Cloud Serverless, and Kysely query builder.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: TiDB Cloud Serverless
- **Query Builder**: Kysely with TiDB dialect
- **Styling**: Tailwind CSS v4
- **Language**: TypeScript

## Features

- ✅ Create new todos
- ✅ View all todos with real-time updates
- ✅ Toggle todo completion status
- ✅ Edit todo titles inline
- ✅ Delete todos with confirmation
- ✅ Statistics display (total, completed, active)
- ✅ Responsive UI with dark mode support
- ✅ Error handling and loading states

## Getting Started

### Prerequisites

- Node.js 20+ installed
- A TiDB Cloud serverless cluster (connection details should be in `.env.local`)

### Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Set up your environment variables:

Create a `.env.local` file in the root directory with your TiDB Cloud connection string:

```env
DATABASE_URL=your_tidb_cloud_connection_string
```

### Database Setup

Before running the application, you need to run the database migrations to create the required tables.

#### Running Migrations

```bash
npm run migrate
```

This will:
- Create a `migrations` table to track executed migrations
- Create the `todos` table with the following schema:
  - `id` (BIGINT, auto-increment, primary key)
  - `title` (VARCHAR(255), required)
  - `completed` (BOOLEAN, default false)
  - `created_at` (TIMESTAMP, auto-set)
  - `updated_at` (TIMESTAMP, auto-updated)
  - Indexes on `completed` and `created_at` for better query performance

#### Migration Files

Migrations are stored in `src/lib/db/migrations/`. Each migration file:
- Is numbered sequentially (e.g., `001_create_todos_table.sql`)
- Contains standard SQL statements compatible with TiDB/MySQL
- Is tracked in the `migrations` table to prevent duplicate execution

### Running the Application

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to use the todo application.

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── todos/
│   │       ├── route.ts           # GET (list) and POST (create) endpoints
│   │       └── [id]/
│   │           └── route.ts       # PATCH (update) and DELETE endpoints
│   ├── layout.tsx                 # Root layout with fonts and metadata
│   ├── page.tsx                   # Main todo list UI (client component)
│   └── globals.css               # Global styles and Tailwind config
└── lib/
    └── db/
        ├── db.ts                  # Kysely database client configuration
        ├── index.ts               # Database exports
        ├── schema.d.ts            # TypeScript type definitions for DB tables
        ├── migrate.ts             # Migration runner script
        └── migrations/
            └── 001_create_todos_table.sql  # Initial todos table migration
```

## API Endpoints

### `GET /api/todos`
List all todos, ordered by creation date (newest first).

**Response:**
```json
[
  {
    "id": 1,
    "title": "Example todo",
    "completed": false,
    "created_at": "2025-11-29T10:00:00Z",
    "updated_at": "2025-11-29T10:00:00Z"
  }
]
```

### `POST /api/todos`
Create a new todo.

**Request:**
```json
{
  "title": "New todo item"
}
```

**Response:** The created todo object (201 status)

### `PATCH /api/todos/[id]`
Update a todo's title or completion status.

**Request:**
```json
{
  "title": "Updated title",     // optional
  "completed": true              // optional
}
```

**Response:** The updated todo object

### `DELETE /api/todos/[id]`
Delete a todo by ID.

**Response:**
```json
{
  "success": true
}
```

## Database Schema

The `todos` table schema (src/lib/db/migrations/001_create_todos_table.sql):

```sql
CREATE TABLE IF NOT EXISTS todos (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_todos_completed (completed),
  INDEX idx_todos_created_at (created_at)
);
```

## Development

### Linting

```bash
npm run lint
```

### Building for Production

```bash
npm run build
```

### Starting Production Server

```bash
npm start
```

## Deployment on Vercel

This application is optimized for deployment on Vercel:

1. Push your code to a Git repository
2. Import the project in Vercel
3. Add your `DATABASE_URL` environment variable in Vercel project settings
4. Deploy

**Important:** Run migrations manually after deployment:
- Use Vercel's serverless function or a separate script to execute `npm run migrate` once
- Or run migrations locally against your production database before deploying

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [TiDB Cloud Documentation](https://docs.pingcap.com/tidbcloud/)
- [Kysely Documentation](https://kysely.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
