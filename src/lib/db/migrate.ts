import { readFileSync } from 'fs';
import { join } from 'path';
import db from './db';
import { sql } from 'kysely';

async function migrate() {
  try {
    console.log('Starting migration...');

    // Create migrations tracking table if it doesn't exist
    await sql`
      CREATE TABLE IF NOT EXISTS migrations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        executed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `.execute(db);

    // Read migration file
    const migrationPath = join(process.cwd(), 'src/lib/db/migrations/001_create_todos_table.sql');
    const migrationSQL = readFileSync(migrationPath, 'utf-8');

    // Check if migration has already been executed
    const result = await sql`
      SELECT * FROM migrations WHERE name = '001_create_todos_table'
    `.execute(db);

    if (result.rows.length > 0) {
      console.log('Migration 001_create_todos_table has already been executed');
      return;
    }

    // Split and execute SQL statements
    const statements = migrationSQL
      .split(';')
      .map(s => {
        // Remove comment lines and trim
        return s
          .split('\n')
          .filter(line => !line.trim().startsWith('--'))
          .join('\n')
          .trim();
      })
      .filter(s => s.length > 0);

    for (const statement of statements) {
      if (statement) {
        console.log('Executing statement:', statement.substring(0, 50) + '...');
        await sql.raw(statement).execute(db);
      }
    }

    // Record migration
    await sql`
      INSERT INTO migrations (name) VALUES ('001_create_todos_table')
    `.execute(db);

    console.log('Migration 001_create_todos_table completed successfully');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    await db.destroy();
  }
}

migrate();
