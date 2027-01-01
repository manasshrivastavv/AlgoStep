import { integer, sqliteTable, text, primaryKey } from 'drizzle-orm/sqlite-core';

export const practice = sqliteTable(
  'practice',
  {
    owner: text('owner').notNull(),
    id: text('id').notNull(),
    payload: text('payload').notNull(),
    updated: integer('updated').notNull(),
  },
  (t) => [primaryKey({ columns: [t.owner, t.id] })],
);
