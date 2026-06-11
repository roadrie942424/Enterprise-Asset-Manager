import { useRoute } from "wouter";
import { useGetCandidate, getGetCandidateQueryKey, useUpdateCandidateStatus, useUpdateCandidateRating, getListCandidatesQueryKey, CandidateStatus } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Mail, Phone, MapPin, Briefcase, Calendar, FileText, Star, Download, Clock } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function CandidateProfile() {
  const [, params] = useRoute("/candidates/:id");
  const id = parseInt(params?.id || "0", 10);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: candidate, isLoading } = useGetCandidate(id, {
    query: { queryKey: getGetCandidateQueryKey(id), enabled: !!id }
  });

  const updateStatus = useUpdateCandidateStatus();
  const updateRating = useUpdateCandidateRating();

  const handleStatusChange = (newStatus: string) => {
    updateStatus.mutate({ id, data: { status: newStatus as any } }, {
      onSuccess: () => {
        toast({ title: "تم التحديث", description: "تم تحديث حالة المتقدم بنجاح" });
        queryClient.invalidateQueries({ queryKey: getGetCandidateQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getListCandidatesQueryKey() });
      }
    });
  };

  const handleRatingChange = (rating: number) => {
    updateRating.mutate({ id, data: { rating } }, {
      onSuccess: () => {
        toast({ title: "تم التحديث", description: "تم تحديث تقييم المتقدم بنجاح" });
        queryClient.invalidateQueries({ queryKey: getGetCandidateQueryKey(id) });
      }
    });
  };

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground animate-pulse">جاري تحميل بيانات المتقدم...</div>;
  }

  if (!candidate) {
    return <div className="p-8 text-center text-red-500">لم يتم العثور على المتقدم</div>;
  }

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
          <div className="w-48">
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
          <Card>
            <CardHeader>
              <CardTitle>المعلومات الشخصية</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a href={`mailto:${candidate.email}`} className="text-primary hover:underline">{candidate.email}</a>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <a href={`tel:${candidate.phone}`} className="text-primary hover:underline" dir="ltr">{candidate.phone}</a>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{candidate.city || 'غير محدد'}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>{candidate.yearsOfExperience} سنوات خبرة</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>تاريخ التقديم: {new Date(candidate.appliedAt).toLocaleDateString('ar-EG')}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>التقييم</CardTitle>
              <CardDescription>تقييم الموارد البشرية للمتقدم</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-1" dir="ltr">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button 
                    key={star} 
                    onClick={() => handleRatingChange(star)}
                    disabled={updateRating.isPending}
                    className="p-1 hover:scale-110 transition-transform focus:outline-none"
                  >
                    <Star className={`h-8 w-8 ${candidate.rating && star <= candidate.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300 hover:text-yellow-200"}`} />
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          <Tabs defaultValue="profile" className="w-full">
            <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
              <TabsTrigger value="profile" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent pb-3 pt-2">
                الملف التعريفي
              </TabsTrigger>
              <TabsTrigger value="resume" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent pb-3 pt-2">
                السيرة الذاتية
              </TabsTrigger>
              <TabsTrigger value="interviews" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent pb-3 pt-2">
                المقابلات والملاحظات
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="profile" className="pt-6 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>الملخص المهني</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {candidate.professionalSummary || "لم يتم توفير ملخص مهني."}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>معلومات إضافية</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">الراتب المتوقع</div>
                      <div className="font-medium">{candidate.expectedSalary ? `${candidate.expectedSalary} ج.م` : 'غير محدد'}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">رقم المرجع</div>
                      <div className="font-medium" dir="ltr">#{candidate.id.toString().padStart(5, '0')}</div>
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
                          <div className="text-xs text-muted-foreground">تم الرفع: {new Date(candidate.appliedAt).toLocaleDateString('ar-EG')}</div>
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

            <TabsContent value="interviews" className="pt-6">
              <Card>
                <CardHeader>
                  <CardTitle>الملاحظات</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap bg-muted/30 p-4 rounded-lg border">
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