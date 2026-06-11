import { useRef, useState } from "react";
import {
  useListCandidates, getListCandidatesQueryKey,
  useCreateCandidate, useListJobs,
} from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/status-badge";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Search, Plus, X, Upload, Loader2, Star } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

const KNOWN_JOBS = [
  "مدير موارد بشرية",
  "مساعد موارد بشرية",
  "محاسب",
  "مراقب وثائق",
  "رئيس مهندسين",
  "مهندس موقع",
  "مسؤول توريد وإدارة العمليات",
  "مشرف موقع",
];

type FormState = {
  fullName: string; phone: string; email: string; city: string;
  jobId: string; customJobTitle: string; useCustomJob: boolean;
  yearsOfExperience: string; expectedSalary: string;
  professionalSummary: string; notes: string;
  cvFileName: string;
};

const emptyForm = (): FormState => ({
  fullName: "", phone: "", email: "", city: "",
  jobId: "", customJobTitle: "", useCustomJob: false,
  yearsOfExperience: "", expectedSalary: "",
  professionalSummary: "", notes: "",
  cvFileName: "",
});

function AddCandidateDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createCandidate = useCreateCandidate();
  const { data: jobs } = useListJobs();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [parsing, setParsing] = useState(false);

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParsing(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/parse-cv", { method: "POST", body: formData });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setForm((f) => ({
        ...f,
        cvFileName: file.name,
        fullName: data.fullName || f.fullName,
        phone: data.phone || f.phone,
        email: data.email || f.email,
        city: data.city || f.city,
        yearsOfExperience: data.yearsOfExperience ? String(data.yearsOfExperience) : f.yearsOfExperience,
        expectedSalary: data.expectedSalary ? String(data.expectedSalary) : f.expectedSalary,
        professionalSummary: data.professionalSummary || f.professionalSummary,
        customJobTitle: data.suggestedJobTitle || f.customJobTitle,
        useCustomJob: !!(data.suggestedJobTitle && !jobs?.find(j => j.title === data.suggestedJobTitle)),
      }));
      toast({ title: "تم الاستخراج", description: "تم ملء البيانات تلقائياً من السيرة الذاتية" });
    } catch {
      toast({ title: "تعذّر الاستخراج", description: "يمكنك ملء البيانات يدوياً", variant: "destructive" });
      setForm((f) => ({ ...f, cvFileName: file.name }));
    } finally {
      setParsing(false);
    }
  };

  const getJobIdForSubmit = (): number | null => {
    if (form.useCustomJob) return null;
    return form.jobId ? parseInt(form.jobId) : null;
  };

  const getJobTitleForNotes = (): string => {
    if (form.useCustomJob) return form.customJobTitle;
    return jobs?.find(j => String(j.id) === form.jobId)?.title || "";
  };

  const isValid = form.fullName && form.phone && form.email &&
    (form.useCustomJob ? form.customJobTitle : form.jobId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    const jobId = getJobIdForSubmit();
    if (!jobId && !form.useCustomJob) {
      toast({ title: "اختر الوظيفة", variant: "destructive" });
      return;
    }

    const targetJobId = jobId ?? (jobs?.[0]?.id ?? 1);
    const notesWithJob = form.useCustomJob
      ? `[الوظيفة المطلوبة: ${form.customJobTitle}]\n${form.notes}`.trim()
      : form.notes;

    createCandidate.mutate(
      {
        data: {
          fullName: form.fullName,
          phone: form.phone,
          email: form.email,
          city: form.city || undefined,
          jobId: targetJobId,
          yearsOfExperience: parseInt(form.yearsOfExperience) || 0,
          expectedSalary: form.expectedSalary ? parseInt(form.expectedSalary) : undefined,
          professionalSummary: form.professionalSummary || undefined,
          notes: notesWithJob || undefined,
        },
      },
      {
        onSuccess: () => {
          toast({ title: "تم الإضافة", description: "تم إضافة المتقدم بنجاح" });
          queryClient.invalidateQueries({ queryKey: getListCandidatesQueryKey() });
          setForm(emptyForm());
          onClose();
        },
        onError: () => toast({ title: "خطأ", description: "فشل في إضافة المتقدم", variant: "destructive" }),
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>إضافة متقدم جديد</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">

          {/* CV Upload */}
          <div
            className="border-2 border-dashed border-border rounded-xl p-4 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-colors"
            onClick={() => !parsing && fileRef.current?.click()}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.doc,.docx"
              className="hidden"
              onChange={handleFileUpload}
            />
            {parsing ? (
              <div className="flex flex-col items-center gap-2 text-primary">
                <Loader2 className="h-7 w-7 animate-spin" />
                <span className="text-sm font-medium">جاري استخراج البيانات...</span>
              </div>
            ) : form.cvFileName ? (
              <div className="flex items-center justify-center gap-2 text-sm">
                <span className="font-medium text-primary">{form.cvFileName}</span>
                <Badge variant="outline" className="text-green-600 border-green-300">تم الرفع</Badge>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
                <Upload className="h-7 w-7" />
                <span className="text-sm font-medium">ارفع السيرة الذاتية لملء البيانات تلقائياً</span>
                <span className="text-xs">PDF أو Word — اختياري</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <Label>الاسم الكامل *</Label>
              <Input placeholder="الاسم الكامل" value={form.fullName} onChange={set("fullName")} required />
            </div>
            <div className="space-y-1.5">
              <Label>رقم الهاتف *</Label>
              <Input placeholder="07xxxxxxxxx" value={form.phone} onChange={set("phone")} required dir="ltr" />
            </div>
            <div className="space-y-1.5">
              <Label>البريد الإلكتروني *</Label>
              <Input type="email" placeholder="example@mail.com" value={form.email} onChange={set("email")} required dir="ltr" />
            </div>
            <div className="space-y-1.5">
              <Label>المدينة</Label>
              <Input placeholder="بغداد" value={form.city} onChange={set("city")} />
            </div>
            <div className="space-y-1.5">
              <Label>سنوات الخبرة</Label>
              <Input type="number" min="0" placeholder="0" value={form.yearsOfExperience} onChange={set("yearsOfExperience")} />
            </div>

            {/* Hybrid Job Field */}
            <div className="col-span-2 space-y-2">
              <div className="flex items-center justify-between">
                <Label>الوظيفة المتقدم لها *</Label>
                <button
                  type="button"
                  className="text-xs text-primary hover:underline"
                  onClick={() => setForm(f => ({ ...f, useCustomJob: !f.useCustomJob, jobId: "", customJobTitle: "" }))}
                >
                  {form.useCustomJob ? "اختر من القائمة" : "أدخل يدوياً"}
                </button>
              </div>
              {form.useCustomJob ? (
                <Input
                  placeholder="مثال: مدير مشروع، محلل بيانات..."
                  value={form.customJobTitle}
                  onChange={set("customJobTitle")}
                  required={form.useCustomJob}
                />
              ) : (
                <Select value={form.jobId} onValueChange={(v) => setForm(f => ({ ...f, jobId: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الوظيفة" />
                  </SelectTrigger>
                  <SelectContent>
                    {jobs?.map((j) => (
                      <SelectItem key={j.id} value={String(j.id)}>{j.title}</SelectItem>
                    ))}
                    {KNOWN_JOBS.filter(kj => !jobs?.find(j => j.title === kj)).map(kj => (
                      <SelectItem key={kj} value={`custom:${kj}`} disabled className="text-muted-foreground">
                        {kj}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="col-span-2 space-y-1.5">
              <Label>الراتب المتوقع (دينار عراقي)</Label>
              <Input type="number" min="0" placeholder="500000" value={form.expectedSalary} onChange={set("expectedSalary")} />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>الملخص المهني</Label>
              <Textarea placeholder="نبذة مختصرة عن المتقدم وخبراته..." value={form.professionalSummary} onChange={set("professionalSummary")} rows={3} />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>ملاحظات</Label>
              <Textarea placeholder="أي ملاحظات إضافية..." value={form.notes} onChange={set("notes")} rows={2} />
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>إلغاء</Button>
            <Button type="submit" disabled={createCandidate.isPending || !isValid}>
              {createCandidate.isPending ? "جاري الإضافة..." : "إضافة المتقدم"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Candidates() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showAdd, setShowAdd] = useState(false);

  const queryParams = {
    search: search || undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
  };

  const { data: candidates, isLoading } = useListCandidates(queryParams, {
    query: { queryKey: getListCandidatesQueryKey(queryParams) },
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <AddCandidateDialog open={showAdd} onClose={() => setShowAdd(false)} />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">المتقدمون</h1>
          <p className="text-muted-foreground mt-1">إدارة السير الذاتية والمتقدمين للوظائف</p>
        </div>
        <Button onClick={() => setShowAdd(true)} className="gap-2">
          <Plus className="h-4 w-4" /> إضافة متقدم جديد
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 bg-card p-4 rounded-lg border">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="بحث بالاسم أو البريد..."
            className="pr-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-full md:w-64">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="تصفية حسب الحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الحالات</SelectItem>
              <SelectItem value="new">جديد</SelectItem>
              <SelectItem value="reviewing">قيد المراجعة</SelectItem>
              <SelectItem value="interviewed">تمت المقابلة</SelectItem>
              <SelectItem value="qualified">مؤهل</SelectItem>
              <SelectItem value="rejected">مرفوض</SelectItem>
              <SelectItem value="hired">تم التعيين</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {search && (
          <Button variant="outline" size="icon" onClick={() => setSearch("")}>
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="bg-card rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">المتقدم</TableHead>
              <TableHead className="text-right">الوظيفة</TableHead>
              <TableHead className="text-right">الخبرة</TableHead>
              <TableHead className="text-right">المدينة</TableHead>
              <TableHead className="text-right">التقييم</TableHead>
              <TableHead className="text-right">الحالة</TableHead>
              <TableHead className="text-right">تاريخ التقديم</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">جاري التحميل...</TableCell>
              </TableRow>
            ) : !candidates?.length ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                  <div className="flex flex-col items-center gap-2">
                    <Search className="h-8 w-8 opacity-20" />
                    <span>{search ? "لا توجد نتائج للبحث" : "لا يوجد متقدمون حتى الآن"}</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              candidates.map((candidate) => (
                <TableRow key={candidate.id} className="hover:bg-muted/50 cursor-pointer group">
                  <TableCell>
                    <Link href={`/candidates/${candidate.id}`}>
                      <div className="font-semibold text-primary group-hover:underline">{candidate.fullName}</div>
                      <div className="text-xs text-muted-foreground">{candidate.email}</div>
                    </Link>
                  </TableCell>
                  <TableCell>{candidate.jobTitle || "-"}</TableCell>
                  <TableCell>{candidate.yearsOfExperience} سنوات</TableCell>
                  <TableCell>{candidate.city || "-"}</TableCell>
                  <TableCell>
                    <RatingLabel rating={candidate.rating} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={candidate.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {new Date(candidate.appliedAt).toLocaleDateString("ar-EG")}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function RatingLabel({ rating }: { rating?: number | null }) {
  const labels: Record<number, { label: string; color: string }> = {
    5: { label: "ممتاز", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
    4: { label: "جيد جداً", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
    3: { label: "جيد", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
    2: { label: "مقبول", color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" },
    1: { label: "سيء", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
  };
  if (!rating) return <span className="text-muted-foreground text-xs">—</span>;
  const r = labels[rating];
  if (!r) return <span className="text-muted-foreground text-xs">—</span>;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${r.color}`}>
      <Star className="h-3 w-3 fill-current" />
      {r.label}
    </span>
  );
}
