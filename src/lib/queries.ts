import { asc, count, desc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { participant, santa } from "@/lib/db/schema";

export type SantaListItem = {
  id: string;
  name: string;
  eventDate: string | null;
  status: "draft" | "locked";
  participants: number;
};

export function listSantas(): SantaListItem[] {
  return db
    .select({
      id: santa.id,
      name: santa.name,
      eventDate: santa.eventDate,
      status: santa.status,
      participants: count(participant.id),
    })
    .from(santa)
    .leftJoin(participant, eq(participant.santaId, santa.id))
    .groupBy(santa.id)
    .orderBy(desc(santa.createdAt))
    .all();
}

export function getSanta(santaId: string) {
  return db.select().from(santa).where(eq(santa.id, santaId)).get();
}

export function listParticipants(santaId: string) {
  return db
    .select()
    .from(participant)
    .where(eq(participant.santaId, santaId))
    .orderBy(asc(participant.sortOrder), asc(participant.createdAt))
    .all();
}
