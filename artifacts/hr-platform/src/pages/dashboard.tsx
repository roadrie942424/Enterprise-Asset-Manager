import {
  useGetDashboardStats, useGetRecruitmentPipeline, useGetMonthlyTrend,
  useGetCandidatesByJob, useGetRecentCandidates,
  getGetDashboardStatsQueryKey, getGetRecruitmentPipelineQueryKey,
  getGetMonthlyTrendQueryKey, getGetCandidatesByJobQueryKey, getGetRecentCandidatesQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FileText, CheckCircle, UserPlus, ArrowLeft } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import { StatusBadge } from "@/components/status-badge";
import { Link } from "wouter";

const COLORS = ["#3b82f6", "#f59e0b", "#8b5cf6", "#10b981", "#ef4444", "#14b8a6"];

const KPI_CARDS = [
  { key: "totalCandidates", label: "إجمالي المتقدمين", Icon: Users, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-950/40" },
  { key: "activeCVs", label: "السير الذاتية النشطة", Icon: FileText, color: "text-violet-500", bg: "bg-violet-50 dark:bg-violet-950/40" },
  { key: "readyToHire", label: "مؤهل للتعيين", Icon: CheckCircle, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-950/40" },
  { key: "hired", label: "تم التعيين هذا الشهر", Icon: UserPlus, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-950/40" },
] as const;

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats({ query: { queryKey: getGetDashboardStatsQueryKey() } });
  const { data: pipeline } = useGetRecruitmentPipeline({ query: { queryKey: getGetRecruitmentPipelineQueryKey() } });
  const { data: monthlyTrend } = useGetMonthlyTrend({ query: { queryKey: getGetMonthlyTrendQueryKey() } });
  const { data: candidatesByJob } = useGetCandidatesByJob({ query: { queryKey: getGetCandidatesByJobQueryKey() } });
  const { data: recentCandidates } = useGetRecentCandidates({ query: { queryKey: getGetRecentCandidatesQueryKey() } });

  if (statsLoading) {
    return (
      <div className="flex justify-center items-center h-64 text-muted-foreground animate-pulse">
        جاري التحميل...
      </div>
    );
  }

  const pipelineData =
    pipeline?.map((p, i) => ({ name: p.label || p.status, value: p.count, color: COLORS[i % COLORS.length] })) || [];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">لوحة التحكم</h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">نظرة عامة على نشاط التوظيف</p>
      </div>

      {/* KPI Cards — 2×2 on mobile, 4 in a row on lg */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {KPI_CARDS.map(({ key, label, Icon, color, bg }) => (
          <Card key={key} className="overflow-hidden">
            <CardContent className="p-4 md:p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs md:text-sm text-muted-foreground leading-snug line-clamp-2">{label}</p>
                  <p className="text-2xl md:text-3xl font-bold mt-2 tabular-nums">
                    {stats?.[key] ?? 0}
                  </p>
                </div>
                <div className={`p-2 md:p-2.5 rounded-xl shrink-0 ${bg}`}>
                  <Icon className={`h-4 w-4 md:h-5 md:w-5 ${color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts row — stack on mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-4">
        <Card className="lg:col-span-4">
          <CardHeader className="pb-2">
            <CardTitle className="text-base md:text-lg">التريند الشهري</CardTitle>
          </CardHeader>
          <CardContent className="px-2 md:px-4">
            <div className="h-[220px] md:h-[300px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrend || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                  <Tooltip cursor={{ fill: "rgba(0,0,0,0.05)" }} />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-base md:text-lg">مراحل التوظيف</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[180px] md:h-[220px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pipelineData}
                    cx="50%" cy="50%"
                    innerRadius={50} outerRadius={72}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pipelineData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-x-3 gap-y-1.5 mt-2" dir="rtl">
              {pipelineData.map((entry, index) => (
                <div key={index} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                  {entry.name}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom row — stack on mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-4">
        <Card className="lg:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-base md:text-lg">المتقدمون حسب الوظيفة</CardTitle>
          </CardHeader>
          <CardContent className="px-2 md:px-4">
            <div className="h-[220px] md:h-[280px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={candidatesByJob || []}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                  <YAxis
                    dataKey="jobTitle"
                    type="category"
                    axisLine={false}
                    tickLine={false}
                    width={90}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip cursor={{ fill: "rgba(0,0,0,0.05)" }} />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base md:text-lg">أحدث المتقدمين</CardTitle>
            <Link href="/candidates" className="text-xs md:text-sm text-primary flex items-center gap-1 hover:underline whitespace-nowrap">
              عرض الكل <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="px-3 md:px-6">
            <div className="space-y-2 md:space-y-3">
              {recentCandidates?.map((candidate) => (
                <div
                  key={candidate.id}
                  className="flex items-center justify-between p-2.5 md:p-3 border rounded-lg hover:bg-muted/50 transition-colors gap-2"
                >
                  <div className="flex flex-col min-w-0">
                    <Link
                      href={`/candidates/${candidate.id}`}
                      className="font-semibold hover:text-primary transition-colors text-sm truncate"
                    >
                      {candidate.fullName}
                    </Link>
                    <span className="text-xs text-muted-foreground truncate">{candidate.jobTitle}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-muted-foreground hidden sm:inline-block whitespace-nowrap">
                      {candidate.yearsOfExperience} سنوات
                    </span>
                    <StatusBadge status={candidate.status} />
                  </div>
                </div>
              ))}
              {(!recentCandidates || recentCandidates.length === 0) && (
                <div className="text-center p-6 text-muted-foreground text-sm">لا يوجد متقدمين حديثين</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
