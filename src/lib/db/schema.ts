import { sql } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
  type AnySQLiteColumn,
} from "drizzle-orm/sqlite-core";

export const santa = sqliteTable("santa", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  eventDate: text("event_date"),
  rules: text("rules"),
  status: text("status", { enum: ["draft", "locked"] })
    .notNull()
    .default("draft"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  lockedAt: integer("locked_at", { mode: "timestamp_ms" }),
});

export const participant = sqliteTable(
  "participant",
  {
    id: text("id").primaryKey(),
    santaId: text("santa_id")
      .notNull()
      .references(() => santa.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    nameKey: text("name_key").notNull(),
    token: text("token").notNull().unique(),
    assigneeId: text("assignee_id").references(
      (): AnySQLiteColumn => participant.id,
      { onDelete: "set null" },
    ),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (table) => [
    uniqueIndex("participant_santa_name_unique").on(
      table.santaId,
      table.nameKey,
    ),
    index("participant_santa_idx").on(table.santaId),
  ],
);

export type Santa = typeof santa.$inferSelect;
export type NewSanta = typeof santa.$inferInsert;
export type Participant = typeof participant.$inferSelect;
export type NewParticipant = typeof participant.$inferInsert;
