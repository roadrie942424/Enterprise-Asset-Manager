import { useRoute } from "wouter";
import {
  useGetCandidate, getGetCandidateQueryKey,
  useUpdateCandidateStatus, useUpdateCandidateRating,
  getListCandidatesQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Mail, Phone, MapPin, Briefcase, Calendar, FileText, Download, Clock } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const RATINGS = [
  { value: 5, label: "ممتاز", color: "bg-green-100 text-green-800 border-green-300 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800", active: "ring-2 ring-green-500" },
  { value: 4, label: "جيد جداً", color: "bg-blue-100 text-blue-800 border-blue-300 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800", active: "ring-2 ring-blue-500" },
  { value: 3, label: "جيد", color: "bg-amber-100 text-amber-800 border-amber-300 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800", active: "ring-2 ring-amber-500" },
  { value: 2, label: "مقبول", color: "bg-orange-100 text-orange-800 border-orange-300 hover:bg-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800", active: "ring-2 ring-orange-500" },
  { value: 1, label: "سيء", color: "bg-red-100 text-red-800 border-red-300 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800", active: "ring-2 ring-red-500" },
];

export default function CandidateProfile() {
  const [, params] = useRoute("/candidates/:id");
  const id = parseInt(params?.id || "0", 10);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: candidate, isLoading } = useGetCandidate(id, {
    query: { queryKey: getGetCandidateQueryKey(id), enabled: !!id },
  });

  const updateStatus = useUpdateCandidateStatus();
  const updateRating = useUpdateCandidateRating();

  const handleStatusChange = (newStatus: string) => {
    updateStatus.mutate({ id, data: { status: newStatus as any } }, {
      onSuccess: () => {
        toast({ title: "تم التحديث", description: "تم تحديث حالة المتقدم بنجاح" });
        queryClient.invalidateQueries({ queryKey: getGetCandidateQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getListCandidatesQueryKey() });
      },
    });
  };

  const handleRatingChange = (rating: number) => {
    updateRating.mutate({ id, data: { rating } }, {
      onSuccess: () => {
        toast({ title: "تم التحديث", description: "تم تحديث تقييم المتقدم" });
        queryClient.invalidateQueries({ queryKey: getGetCandidateQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getListCandidatesQueryKey() });
      },
    });
  };

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground animate-pulse">جاري تحميل بيانات المتقدم...</div>;
  }

  if (!candidate) {
    return <div className="p-8 text-center text-red-500">لم يتم العثور على المتقدم</div>;
  }

  const currentRating = RATINGS.find(r => r.value === candidate.rating);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{candidate.fullName}</h1>
          <p className="text-muted-foreground mt-1 flex items-center gap-2">
            <Briefcase className="h-4 w-4" /> {candidate.jobTitle}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-52">
            <Select value={candidate.status} onValueChange={handleStatusChange} disabled={updateStatus.isPending}>
              <SelectTrigger>
                <SelectValue placeholder="تغيير الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="new">جديد</SelectItem>
                <SelectItem value="reviewing">قيد المراجعة</SelectItem>
                <SelectItem value="interviewed">تمت المقابلة</SelectItem>
                <SelectItem value="qualified">مؤهل</SelectItem>
                <SelectItem value="rejected">مرفوض</SelectItem>
                <SelectItem value="hired">تم التعيين</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <StatusBadge status={candidate.status} className="text-sm px-3 py-1" />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1 space-y-6">
          {/* Personal Info */}
          <Card>
            <CardHeader>
              <CardTitle>المعلومات الشخصية</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                <a href={`mailto:${candidate.email}`} className="text-primary hover:underline truncate">{candidate.email}</a>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                <a href={`tel:${candidate.phone}`} className="text-primary hover:underline" dir="ltr">{candidate.phone}</a>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                <span>{candidate.city || "غير محدد"}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                <span>{candidate.yearsOfExperience} سنوات خبرة</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
                <span>{new Date(candidate.appliedAt).toLocaleDateString("ar-EG")}</span>
              </div>
            </CardContent>
          </Card>

          {/* Rating Card */}
          <Card>
            <CardHeader>
              <CardTitle>تقييم المتقدم</CardTitle>
              <CardDescription>
                {currentRating ? (
                  <span className={cn("inline-block px-2 py-0.5 rounded-full text-xs font-semibold border", currentRating.color)}>
                    التقييم الحالي: {currentRating.label}
                  </span>
                ) : "لم يتم التقييم بعد"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                {RATINGS.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    disabled={updateRating.isPending}
                    onClick={() => handleRatingChange(r.value)}
                    className={cn(
                      "w-full text-center py-2 px-3 rounded-lg border text-sm font-medium transition-all",
                      r.color,
                      candidate.rating === r.value ? r.active : "opacity-70 hover:opacity-100"
                    )}
                  >
                    {r.label}
                  </button>
                ))}
                {candidate.rating && (
                  <button
                    type="button"
                    disabled={updateRating.isPending}
                    onClick={() => handleRatingChange(0 as any)}
                    className="w-full text-center py-1.5 px-3 rounded-lg border border-dashed text-xs text-muted-foreground hover:text-foreground transition-colors mt-1"
                  >
                    إزالة التقييم
                  </button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <div className="md:col-span-2">
          <Tabs defaultValue="profile" className="w-full">
            <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
              <TabsTrigger value="profile" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent pb-3 pt-2">
                الملف التعريفي
              </TabsTrigger>
              <TabsTrigger value="resume" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent pb-3 pt-2">
                السيرة الذاتية
              </TabsTrigger>
              <TabsTrigger value="notes" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent pb-3 pt-2">
                الملاحظات
              </TabsTrigger>
            </TabsList>

            <TabsContent value="profile" className="pt-6 space-y-6">
              <Card>
                <CardHeader><CardTitle>الملخص المهني</CardTitle></CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {candidate.professionalSummary || "لم يتم توفير ملخص مهني."}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>معلومات إضافية</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">الراتب المتوقع</div>
                      <div className="font-medium">
                        {candidate.expectedSalary
                          ? `${candidate.expectedSalary.toLocaleString("ar-IQ")} دينار عراقي`
                          : "غير محدد"}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">رقم المرجع</div>
                      <div className="font-medium" dir="ltr">#{String(candidate.id).padStart(5, "0")}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="resume" className="pt-6">
              <Card>
                <CardContent className="pt-6">
                  {candidate.cvFileName ? (
                    <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/20">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-primary/10 text-primary rounded-lg">
                          <FileText className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="font-medium">{candidate.cvFileName}</div>
                          <div className="text-xs text-muted-foreground">
                            تم الرفع: {new Date(candidate.appliedAt).toLocaleDateString("ar-EG")}
                          </div>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="gap-2">
                        <Download className="h-4 w-4" /> تحميل
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
                      <FileText className="h-12 w-12 mx-auto mb-3 opacity-20" />
                      <p>لم يتم إرفاق سيرة ذاتية</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notes" className="pt-6">
              <Card>
                <CardHeader><CardTitle>الملاحظات</CardTitle></CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap bg-muted/30 p-4 rounded-lg border min-h-[80px]">
                    {candidate.notes || "لا توجد ملاحظات."}
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
