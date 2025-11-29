import { NextRequest, NextResponse } from 'next/server';
import db, { type DB } from '@/lib/db';

type RouteContext = {
  params: Promise<{ id: string }>;
};

// PATCH /api/todos/[id] - Update a todo
export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;
    const todoId = parseInt(id, 10);

    if (isNaN(todoId)) {
      return NextResponse.json(
        { error: 'Invalid todo ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { title, completed } = body;

    // Build update object dynamically
    const updates: Partial<{ title: string; completed: boolean }> = {};

    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim().length === 0) {
        return NextResponse.json(
          { error: 'Title must be a non-empty string' },
          { status: 400 }
        );
      }
      updates.title = title.trim();
    }

    if (completed !== undefined) {
      if (typeof completed !== 'boolean') {
        return NextResponse.json(
          { error: 'Completed must be a boolean' },
          { status: 400 }
        );
      }
      updates.completed = completed;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: 'No fields to update' },
        { status: 400 }
      );
    }

    await db
      .updateTable('todos')
      .set(updates)
      .where('id', '=', todoId)
      .executeTakeFirst();

    // Fetch the updated todo
    const todo = await db
      .selectFrom('todos')
      .selectAll()
      .where('id', '=', todoId)
      .executeTakeFirst();

    if (!todo) {
      return NextResponse.json(
        { error: 'Todo not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(todo);
  } catch (error) {
    console.error('Failed to update todo:', error);
    return NextResponse.json(
      { error: 'Failed to update todo' },
      { status: 500 }
    );
  }
}

// DELETE /api/todos/[id] - Delete a todo
export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;
    const todoId = parseInt(id, 10);

    if (isNaN(todoId)) {
      return NextResponse.json(
        { error: 'Invalid todo ID' },
        { status: 400 }
      );
    }

    // Check if todo exists before deleting
    const existingTodo = await db
      .selectFrom('todos')
      .select('id')
      .where('id', '=', todoId)
      .executeTakeFirst();

    if (!existingTodo) {
      return NextResponse.json(
        { error: 'Todo not found' },
        { status: 404 }
      );
    }

    await db
      .deleteFrom('todos')
      .where('id', '=', todoId)
      .executeTakeFirst();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete todo:', error);
    return NextResponse.json(
      { error: 'Failed to delete todo' },
      { status: 500 }
    );
  }
}
