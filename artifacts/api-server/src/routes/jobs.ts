import { Router } from "express";
import { db } from "@workspace/db";
import { jobsTable, candidatesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import {
  CreateJobBody,
  GetJobParams,
  UpdateJobParams,
  UpdateJobBody,
  DeleteJobParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/jobs", async (_req, res) => {
  const rows = await db
    .select({
      id: jobsTable.id,
      title: jobsTable.title,
      department: jobsTable.department,
      description: jobsTable.description,
      isActive: jobsTable.isActive,
      createdAt: jobsTable.createdAt,
      candidateCount: sql<number>`cast(count(${candidatesTable.id}) as int)`,
    })
    .from(jobsTable)
    .leftJoin(candidatesTable, eq(candidatesTable.jobId, jobsTable.id))
    .groupBy(jobsTable.id)
    .orderBy(jobsTable.title);

  res.json(rows);
});

router.post("/jobs", async (req, res) => {
  const parsed = CreateJobBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const [row] = await db.insert(jobsTable).values(parsed.data).returning();
  res.status(201).json({ ...row, candidateCount: 0 });
});

router.get("/jobs/:id", async (req, res) => {
  const parsed = GetJobParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  const rows = await db
    .select({
      id: jobsTable.id,
      title: jobsTable.title,
      department: jobsTable.department,
      description: jobsTable.description,
      isActive: jobsTable.isActive,
      createdAt: jobsTable.createdAt,
      candidateCount: sql<number>`cast(count(${candidatesTable.id}) as int)`,
    })
    .from(jobsTable)
    .leftJoin(candidatesTable, eq(candidatesTable.jobId, jobsTable.id))
    .where(eq(jobsTable.id, parsed.data.id))
    .groupBy(jobsTable.id);
  if (!rows[0]) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  res.json(rows[0]);
});

router.patch("/jobs/:id", async (req, res) => {
  const paramsParsed = UpdateJobParams.safeParse({ id: Number(req.params.id) });
  const bodyParsed = UpdateJobBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  await db.update(jobsTable).set(bodyParsed.data).where(eq(jobsTable.id, paramsParsed.data.id));
  const rows = await db
    .select({
      id: jobsTable.id,
      title: jobsTable.title,
      department: jobsTable.department,
      description: jobsTable.description,
      isActive: jobsTable.isActive,
      createdAt: jobsTable.createdAt,
      candidateCount: sql<number>`cast(count(${candidatesTable.id}) as int)`,
    })
    .from(jobsTable)
    .leftJoin(candidatesTable, eq(candidatesTable.jobId, jobsTable.id))
    .where(eq(jobsTable.id, paramsParsed.data.id))
    .groupBy(jobsTable.id);
  res.json(rows[0]);
});

router.delete("/jobs/:id", async (req, res) => {
  const parsed = DeleteJobParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  await db.delete(jobsTable).where(eq(jobsTable.id, parsed.data.id));
  res.status(204).send();
});

export default router;
