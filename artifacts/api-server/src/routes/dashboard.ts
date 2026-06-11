import { Router } from "express";
import { db } from "@workspace/db";
import { candidatesTable, jobsTable } from "@workspace/db";
import { eq, sql, gte } from "drizzle-orm";

const router = Router();

router.get("/dashboard/stats", async (_req, res) => {
  const [counts] = await db
    .select({
      totalCandidates: sql<number>`cast(count(*) as int)`,
      activeCVs: sql<number>`cast(count(*) filter (where ${candidatesTable.status} != 'rejected' and ${candidatesTable.status} != 'hired') as int)`,
      readyToHire: sql<number>`cast(count(*) filter (where ${candidatesTable.status} = 'qualified') as int)`,
      hired: sql<number>`cast(count(*) filter (where ${candidatesTable.status} = 'hired') as int)`,
      newThisMonth: sql<number>`cast(count(*) filter (where ${candidatesTable.appliedAt} >= date_trunc('month', now())) as int)`,
      avgRating: sql<number>`coalesce(avg(${candidatesTable.rating}), 0)`,
    })
    .from(candidatesTable);

  res.json({
    totalCandidates: counts.totalCandidates,
    activeCVs: counts.activeCVs,
    readyToHire: counts.readyToHire,
    hired: counts.hired,
    newThisMonth: counts.newThisMonth,
    avgRating: Math.round(Number(counts.avgRating) * 10) / 10,
  });
});

router.get("/dashboard/pipeline", async (_req, res) => {
  const statusLabels: Record<string, string> = {
    new: "جديد",
    reviewing: "قيد المراجعة",
    interviewed: "تمت المقابلة",
    qualified: "مؤهل",
    rejected: "مرفوض",
    hired: "تم التعيين",
  };

  const rows = await db
    .select({
      status: candidatesTable.status,
      count: sql<number>`cast(count(*) as int)`,
    })
    .from(candidatesTable)
    .groupBy(candidatesTable.status);

  const allStatuses = ["new", "reviewing", "interviewed", "qualified", "rejected", "hired"];
  const countMap = Object.fromEntries(rows.map((r) => [r.status, r.count]));

  res.json(
    allStatuses.map((status) => ({
      status,
      count: countMap[status] ?? 0,
      label: statusLabels[status] ?? status,
    }))
  );
});

router.get("/dashboard/monthly", async (_req, res) => {
  const rows = await db
    .select({
      month: sql<string>`to_char(date_trunc('month', ${candidatesTable.appliedAt}), 'YYYY-MM')`,
      count: sql<number>`cast(count(*) as int)`,
    })
    .from(candidatesTable)
    .where(gte(candidatesTable.appliedAt, sql`now() - interval '12 months'`))
    .groupBy(sql`date_trunc('month', ${candidatesTable.appliedAt})`)
    .orderBy(sql`date_trunc('month', ${candidatesTable.appliedAt})`);

  res.json(rows);
});

router.get("/dashboard/by-job", async (_req, res) => {
  const rows = await db
    .select({
      jobId: jobsTable.id,
      jobTitle: jobsTable.title,
      count: sql<number>`cast(count(${candidatesTable.id}) as int)`,
    })
    .from(jobsTable)
    .leftJoin(candidatesTable, eq(candidatesTable.jobId, jobsTable.id))
    .groupBy(jobsTable.id, jobsTable.title)
    .orderBy(sql`cast(count(${candidatesTable.id}) as int) desc`);

  res.json(rows);
});

router.get("/dashboard/recent", async (_req, res) => {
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
    .orderBy(sql`${candidatesTable.appliedAt} desc`)
    .limit(10);

  res.json(rows);
});

export default router;
