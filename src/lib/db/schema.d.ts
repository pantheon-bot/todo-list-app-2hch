import { Generated, Insertable, Selectable, Updateable } from 'kysely';

export interface TodoTable {
  id: Generated<number>;
  title: string;
  completed: Generated<boolean>;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

export type Todo = Selectable<TodoTable>;
export type NewTodo = Insertable<TodoTable>;
export type TodoUpdate = Updateable<TodoTable>;

export interface DB {
  todos: TodoTable;
}