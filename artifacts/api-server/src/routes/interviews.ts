import { Router } from "express";
import { db } from "@workspace/db";
import { interviewsTable, candidatesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import {
  ListInterviewsQueryParams,
  CreateInterviewBody,
  UpdateInterviewParams,
  UpdateInterviewBody,
  DeleteInterviewParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/interviews", async (req, res) => {
  const parsed = ListInterviewsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }
  const { candidateId } = parsed.data;

  const query = db
    .select({
      id: interviewsTable.id,
      candidateId: interviewsTable.candidateId,
      candidateName: candidatesTable.fullName,
      scheduledAt: interviewsTable.scheduledAt,
      outcome: interviewsTable.outcome,
      notes: interviewsTable.notes,
      interviewerName: interviewsTable.interviewerName,
      createdAt: interviewsTable.createdAt,
    })
    .from(interviewsTable)
    .leftJoin(candidatesTable, eq(interviewsTable.candidateId, candidatesTable.id))
    .orderBy(sql`${interviewsTable.scheduledAt} desc`);

  const rows = candidateId != null
    ? await query.where(eq(interviewsTable.candidateId, candidateId))
    : await query;

  res.json(rows);
});

router.post("/interviews", async (req, res) => {
  const parsed = CreateInterviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const [row] = await db.insert(interviewsTable).values({
    candidateId: parsed.data.candidateId,
    scheduledAt: new Date(parsed.data.scheduledAt),
    interviewerName: parsed.data.interviewerName,
    notes: parsed.data.notes,
  }).returning();

  const enriched = await db
    .select({
      id: interviewsTable.id,
      candidateId: interviewsTable.candidateId,
      candidateName: candidatesTable.fullName,
      scheduledAt: interviewsTable.scheduledAt,
      outcome: interviewsTable.outcome,
      notes: interviewsTable.notes,
      interviewerName: interviewsTable.interviewerName,
      createdAt: interviewsTable.createdAt,
    })
    .from(interviewsTable)
    .leftJoin(candidatesTable, eq(interviewsTable.candidateId, candidatesTable.id))
    .where(eq(interviewsTable.id, row.id));

  res.status(201).json(enriched[0]);
});

router.patch("/interviews/:id", async (req, res) => {
  const paramsParsed = UpdateInterviewParams.safeParse({ id: Number(req.params.id) });
  const bodyParsed = UpdateInterviewBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const updateData: Record<string, unknown> = {};
  if (bodyParsed.data.scheduledAt) updateData.scheduledAt = new Date(bodyParsed.data.scheduledAt);
  if (bodyParsed.data.outcome) updateData.outcome = bodyParsed.data.outcome;
  if (bodyParsed.data.notes !== undefined) updateData.notes = bodyParsed.data.notes;
  if (bodyParsed.data.interviewerName !== undefined) updateData.interviewerName = bodyParsed.data.interviewerName;

  await db.update(interviewsTable).set(updateData).where(eq(interviewsTable.id, paramsParsed.data.id));

  const rows = await db
    .select({
      id: interviewsTable.id,
      candidateId: interviewsTable.candidateId,
      candidateName: candidatesTable.fullName,
      scheduledAt: interviewsTable.scheduledAt,
      outcome: interviewsTable.outcome,
      notes: interviewsTable.notes,
      interviewerName: interviewsTable.interviewerName,
      createdAt: interviewsTable.createdAt,
    })
    .from(interviewsTable)
    .leftJoin(candidatesTable, eq(interviewsTable.candidateId, candidatesTable.id))
    .where(eq(interviewsTable.id, paramsParsed.data.id));

  res.json(rows[0]);
});

router.delete("/interviews/:id", async (req, res) => {
  const parsed = DeleteInterviewParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  await db.delete(interviewsTable).where(eq(interviewsTable.id, parsed.data.id));
  res.status(204).send();
});

export default router;
