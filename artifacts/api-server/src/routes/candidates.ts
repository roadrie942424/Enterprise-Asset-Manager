import { Router } from "express";
import { db } from "@workspace/db";
import { candidatesTable, jobsTable } from "@workspace/db";
import { eq, ilike, and, gte, lte, sql } from "drizzle-orm";
import {
  ListCandidatesQueryParams,
  CreateCandidateBody,
  UpdateCandidateParams,
  UpdateCandidateBody,
  DeleteCandidateParams,
  GetCandidateParams,
  UpdateCandidateStatusParams,
  UpdateCandidateStatusBody,
  UpdateCandidateRatingParams,
  UpdateCandidateRatingBody,
} from "@workspace/api-zod";

const router = Router();

router.get("/candidates", async (req, res) => {
  const parsed = ListCandidatesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }
  const { jobId, status, search, minExperience, maxExperience, minRating, city } = parsed.data;

  const conditions = [];
  if (jobId != null) conditions.push(eq(candidatesTable.jobId, jobId));
  if (status) conditions.push(eq(candidatesTable.status, status));
  if (search) conditions.push(ilike(candidatesTable.fullName, `%${search}%`));
  if (minExperience != null) conditions.push(gte(candidatesTable.yearsOfExperience, minExperience));
  if (maxExperience != null) conditions.push(lte(candidatesTable.yearsOfExperience, maxExperience));
  if (minRating != null) conditions.push(gte(candidatesTable.rating, minRating));
  if (city) conditions.push(ilike(candidatesTable.city, `%${city}%`));

  const rows = await db
    .select({
      id: candidatesTable.id,
      fullName: candidatesTable.fullName,
      phone: candidatesTable.phone,
      email: candidatesTable.email,
      city: candidatesTable.city,
      jobId: candidatesTable.jobId,
      jobTitle: jobsTable.title,
      status: candidatesTable.status,
      appliedAt: candidatesTable.appliedAt,
      expectedSalary: candidatesTable.expectedSalary,
      yearsOfExperience: candidatesTable.yearsOfExperience,
      professionalSummary: candidatesTable.professionalSummary,
      rating: candidatesTable.rating,
      notes: candidatesTable.notes,
      cvFileName: candidatesTable.cvFileName,
      cvFileUrl: candidatesTable.cvFileUrl,
    })
    .from(candidatesTable)
    .leftJoin(jobsTable, eq(candidatesTable.jobId, jobsTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(sql`${candidatesTable.appliedAt} desc`);

  res.json(rows);
});

router.post("/candidates", async (req, res) => {
  const parsed = CreateCandidateBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const [row] = await db.insert(candidatesTable).values(parsed.data).returning();
  const withJob = await db
    .select({
      id: candidatesTable.id,
      fullName: candidatesTable.fullName,
      phone: candidatesTable.phone,
      email: candidatesTable.email,
      city: candidatesTable.city,
      jobId: candidatesTable.jobId,
      jobTitle: jobsTable.title,
      status: candidatesTable.status,
      appliedAt: candidatesTable.appliedAt,
      expectedSalary: candidatesTable.expectedSalary,
      yearsOfExperience: candidatesTable.yearsOfExperience,
      professionalSummary: candidatesTable.professionalSummary,
      rating: candidatesTable.rating,
      notes: candidatesTable.notes,
      cvFileName: candidatesTable.cvFileName,
      cvFileUrl: candidatesTable.cvFileUrl,
    })
    .from(candidatesTable)
    .leftJoin(jobsTable, eq(candidatesTable.jobId, jobsTable.id))
    .where(eq(candidatesTable.id, row.id));
  res.status(201).json(withJob[0]);
});

router.get("/candidates/:id", async (req, res) => {
  const parsed = GetCandidateParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  const rows = await db
    .select({
      id: candidatesTable.id,
      fullName: candidatesTable.fullName,
      phone: candidatesTable.phone,
      email: candidatesTable.email,
      city: candidatesTable.city,
      jobId: candidatesTable.jobId,
      jobTitle: jobsTable.title,
      status: candidatesTable.status,
      appliedAt: candidatesTable.appliedAt,
      expectedSalary: candidatesTable.expectedSalary,
      yearsOfExperience: candidatesTable.yearsOfExperience,
      professionalSummary: candidatesTable.professionalSummary,
      rating: candidatesTable.rating,
      notes: candidatesTable.notes,
      cvFileName: candidatesTable.cvFileName,
      cvFileUrl: candidatesTable.cvFileUrl,
    })
    .from(candidatesTable)
    .leftJoin(jobsTable, eq(candidatesTable.jobId, jobsTable.id))
    .where(eq(candidatesTable.id, parsed.data.id));

  if (!rows[0]) {
    res.status(404).json({ error: "Candidate not found" });
    return;
  }
  res.json(rows[0]);
});

router.patch("/candidates/:id", async (req, res) => {
  const paramsParsed = UpdateCandidateParams.safeParse({ id: Number(req.params.id) });
  const bodyParsed = UpdateCandidateBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  await db.update(candidatesTable).set(bodyParsed.data).where(eq(candidatesTable.id, paramsParsed.data.id));
  const rows = await db
    .select({
      id: candidatesTable.id,
      fullName: candidatesTable.fullName,
      phone: candidatesTable.phone,
      email: candidatesTable.email,
      city: candidatesTable.city,
      jobId: candidatesTable.jobId,
      jobTitle: jobsTable.title,
      status: candidatesTable.status,
      appliedAt: candidatesTable.appliedAt,
      expectedSalary: candidatesTable.expectedSalary,
      yearsOfExperience: candidatesTable.yearsOfExperience,
      professionalSummary: candidatesTable.professionalSummary,
      rating: candidatesTable.rating,
      notes: candidatesTable.notes,
      cvFileName: candidatesTable.cvFileName,
      cvFileUrl: candidatesTable.cvFileUrl,
    })
    .from(candidatesTable)
    .leftJoin(jobsTable, eq(candidatesTable.jobId, jobsTable.id))
    .where(eq(candidatesTable.id, paramsParsed.data.id));
  res.json(rows[0]);
});

router.delete("/candidates/:id", async (req, res) => {
  const parsed = DeleteCandidateParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  await db.delete(candidatesTable).where(eq(candidatesTable.id, parsed.data.id));
  res.status(204).send();
});

router.patch("/candidates/:id/status", async (req, res) => {
  const paramsParsed = UpdateCandidateStatusParams.safeParse({ id: Number(req.params.id) });
  const bodyParsed = UpdateCandidateStatusBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  await db.update(candidatesTable).set({ status: bodyParsed.data.status }).where(eq(candidatesTable.id, paramsParsed.data.id));
  const rows = await db
    .select({
      id: candidatesTable.id,
      fullName: candidatesTable.fullName,
      phone: candidatesTable.phone,
      email: candidatesTable.email,
      city: candidatesTable.city,
      jobId: candidatesTable.jobId,
      jobTitle: jobsTable.title,
      status: candidatesTable.status,
      appliedAt: candidatesTable.appliedAt,
      expectedSalary: candidatesTable.expectedSalary,
      yearsOfExperience: candidatesTable.yearsOfExperience,
      professionalSummary: candidatesTable.professionalSummary,
      rating: candidatesTable.rating,
      notes: candidatesTable.notes,
      cvFileName: candidatesTable.cvFileName,
      cvFileUrl: candidatesTable.cvFileUrl,
    })
    .from(candidatesTable)
    .leftJoin(jobsTable, eq(candidatesTable.jobId, jobsTable.id))
    .where(eq(candidatesTable.id, paramsParsed.data.id));
  res.json(rows[0]);
});

router.patch("/candidates/:id/rating", async (req, res) => {
  const paramsParsed = UpdateCandidateRatingParams.safeParse({ id: Number(req.params.id) });
  const bodyParsed = UpdateCandidateRatingBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  await db.update(candidatesTable).set({ rating: bodyParsed.data.rating }).where(eq(candidatesTable.id, paramsParsed.data.id));
  const rows = await db
    .select({
      id: candidatesTable.id,
      fullName: candidatesTable.fullName,
      phone: candidatesTable.phone,
      email: candidatesTable.email,
      city: candidatesTable.city,
      jobId: candidatesTable.jobId,
      jobTitle: jobsTable.title,
      status: candidatesTable.status,
      appliedAt: candidatesTable.appliedAt,
      expectedSalary: candidatesTable.expectedSalary,
      yearsOfExperience: candidatesTable.yearsOfExperience,
      professionalSummary: candidatesTable.professionalSummary,
      rating: candidatesTable.rating,
      notes: candidatesTable.notes,
      cvFileName: candidatesTable.cvFileName,
      cvFileUrl: candidatesTable.cvFileUrl,
    })
    .from(candidatesTable)
    .leftJoin(jobsTable, eq(candidatesTable.jobId, jobsTable.id))
    .where(eq(candidatesTable.id, paramsParsed.data.id));
  res.json(rows[0]);
});

export default router;
