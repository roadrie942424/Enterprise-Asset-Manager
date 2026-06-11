import { useGetDashboardStats, useGetRecruitmentPipeline, useGetMonthlyTrend, useGetCandidatesByJob, useGetRecentCandidates, getGetDashboardStatsQueryKey, getGetRecruitmentPipelineQueryKey, getGetMonthlyTrendQueryKey, getGetCandidatesByJobQueryKey, getGetRecentCandidatesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FileText, CheckCircle, UserPlus, ArrowLeft } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { StatusBadge } from "@/components/status-badge";
import { Link } from "wouter";

const COLORS = ['#3b82f6', '#f59e0b', '#8b5cf6', '#10b981', '#ef4444', '#14b8a6'];

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats({ query: { queryKey: getGetDashboardStatsQueryKey() } });
  const { data: pipeline } = useGetRecruitmentPipeline({ query: { queryKey: getGetRecruitmentPipelineQueryKey() } });
  const { data: monthlyTrend } = useGetMonthlyTrend({ query: { queryKey: getGetMonthlyTrendQueryKey() } });
  const { data: candidatesByJob } = useGetCandidatesByJob({ query: { queryKey: getGetCandidatesByJobQueryKey() } });
  const { data: recentCandidates } = useGetRecentCandidates({ query: { queryKey: getGetRecentCandidatesQueryKey() } });

  if (statsLoading) {
    return <div className="animate-pulse flex space-x-4 h-full w-full justify-center items-center">جاري التحميل...</div>;
  }

  const pipelineData = pipeline?.map((p, i) => ({ name: p.label || p.status, value: p.count, color: COLORS[i % COLORS.length] })) || [];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">لوحة التحكم</h1>
        <p className="text-muted-foreground mt-2">نظرة عامة على نشاط التوظيف الخاص بك</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي المتقدمين</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalCandidates || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">السير الذاتية النشطة</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.activeCVs || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">مؤهل للتعيين</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.readyToHire || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">تم التعيين هذا الشهر</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.hired || 0}</div>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>التريند الشهري</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
             <div className="h-[300px] w-full" dir="ltr">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyTrend || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip cursor={{fill: 'rgba(0,0,0,0.05)'}} />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
               </ResponsiveContainer>
             </div>
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>مراحل التوظيف</CardTitle>
          </CardHeader>
          <CardContent>
              <div className="h-[300px] w-full" dir="ltr">
               <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pipelineData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {pipelineData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
               </ResponsiveContainer>
               <div className="flex flex-wrap justify-center gap-2 mt-4" dir="rtl">
                 {pipelineData.map((entry, index) => (
                   <div key={index} className="flex items-center text-xs text-muted-foreground">
                     <div className="w-3 h-3 rounded-full mr-2 ml-1" style={{ backgroundColor: entry.color }} />
                     {entry.name}
                   </div>
                 ))}
               </div>
             </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>المتقدمون حسب الوظيفة</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="h-[300px] w-full" dir="ltr">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={candidatesByJob || []} layout="vertical" margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                    <XAxis type="number" axisLine={false} tickLine={false} />
                    <YAxis dataKey="jobTitle" type="category" axisLine={false} tickLine={false} width={100} />
                    <Tooltip cursor={{fill: 'rgba(0,0,0,0.05)'}} />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                  </BarChart>
               </ResponsiveContainer>
             </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle>أحدث المتقدمين</CardTitle>
            <Link href="/candidates" className="text-sm text-primary flex items-center gap-1 hover:underline">
              عرض الكل <ArrowLeft className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentCandidates?.map((candidate) => (
                <div key={candidate.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex flex-col">
                    <Link href={`/candidates/${candidate.id}`} className="font-semibold hover:text-primary transition-colors">
                      {candidate.fullName}
                    </Link>
                    <span className="text-sm text-muted-foreground">{candidate.jobTitle}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-muted-foreground hidden md:inline-block">
                      {candidate.yearsOfExperience} سنوات خبرة
                    </span>
                    <StatusBadge status={candidate.status} />
                  </div>
                </div>
              ))}
              {(!recentCandidates || recentCandidates.length === 0) && (
                <div className="text-center p-4 text-muted-foreground">لا يوجد متقدمين حديثين</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}