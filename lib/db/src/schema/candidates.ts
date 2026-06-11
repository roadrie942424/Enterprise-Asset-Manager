import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { jobsTable } from "./jobs";

export const candidatesTable = pgTable("candidates", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  city: text("city"),
  jobId: integer("job_id").notNull().references(() => jobsTable.id),
  status: text("status").notNull().default("new"),
  appliedAt: timestamp("applied_at").notNull().defaultNow(),
  expectedSalary: integer("expected_salary"),
  yearsOfExperience: integer("years_of_experience").notNull().default(0),
  professionalSummary: text("professional_summary"),
  rating: integer("rating"),
  notes: text("notes"),
  cvFileName: text("cv_file_name"),
  cvFileUrl: text("cv_file_url"),
});

export const insertCandidateSchema = createInsertSchema(candidatesTable).omit({
  id: true,
  appliedAt: true,
});
export type InsertCandidate = z.infer<typeof insertCandidateSchema>;
export type Candidate = typeof candidatesTable.$inferSelect;
