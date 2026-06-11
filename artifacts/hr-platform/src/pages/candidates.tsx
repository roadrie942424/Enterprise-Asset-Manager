import { useState } from "react";
import {
  useListCandidates, getListCandidatesQueryKey,
  useCreateCandidate, useListJobs,
} from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/status-badge";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Search, Filter, Star, Plus, X } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

function AddCandidateDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createCandidate = useCreateCandidate();
  const { data: jobs } = useListJobs();

  const [form, setForm] = useState({
    fullName: "", phone: "", email: "", city: "",
    jobId: "", yearsOfExperience: "", expectedSalary: "",
    professionalSummary: "", notes: "",
  });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName || !form.phone || !form.email || !form.jobId) return;
    createCandidate.mutate(
      {
        data: {
          fullName: form.fullName,
          phone: form.phone,
          email: form.email,
          city: form.city || undefined,
          jobId: parseInt(form.jobId),
          yearsOfExperience: parseInt(form.yearsOfExperience) || 0,
          expectedSalary: form.expectedSalary ? parseInt(form.expectedSalary) : undefined,
          professionalSummary: form.professionalSummary || undefined,
          notes: form.notes || undefined,
        },
      },
      {
        onSuccess: () => {
          toast({ title: "تم الإضافة", description: "تم إضافة المتقدم بنجاح" });
          queryClient.invalidateQueries({ queryKey: getListCandidatesQueryKey() });
          setForm({ fullName: "", phone: "", email: "", city: "", jobId: "", yearsOfExperience: "", expectedSalary: "", professionalSummary: "", notes: "" });
          onClose();
        },
        onError: () => toast({ title: "خطأ", description: "فشل في إضافة المتقدم", variant: "destructive" }),
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>إضافة متقدم جديد</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <Label>الاسم الكامل *</Label>
              <Input placeholder="الاسم الكامل" value={form.fullName} onChange={set("fullName")} required />
            </div>
            <div className="space-y-1.5">
              <Label>رقم الهاتف *</Label>
              <Input placeholder="05xxxxxxxx" value={form.phone} onChange={set("phone")} required dir="ltr" />
            </div>
            <div className="space-y-1.5">
              <Label>البريد الإلكتروني *</Label>
              <Input type="email" placeholder="example@mail.com" value={form.email} onChange={set("email")} required dir="ltr" />
            </div>
            <div className="space-y-1.5">
              <Label>المدينة</Label>
              <Input placeholder="الرياض" value={form.city} onChange={set("city")} />
            </div>
            <div className="space-y-1.5">
              <Label>سنوات الخبرة</Label>
              <Input type="number" min="0" placeholder="0" value={form.yearsOfExperience} onChange={set("yearsOfExperience")} />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>الوظيفة المتقدم لها *</Label>
              <Select value={form.jobId} onValueChange={(v) => setForm((f) => ({ ...f, jobId: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر الوظيفة" />
                </SelectTrigger>
                <SelectContent>
                  {jobs?.map((j) => (
                    <SelectItem key={j.id} value={String(j.id)}>{j.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>الراتب المتوقع (ريال)</Label>
              <Input type="number" min="0" placeholder="10000" value={form.expectedSalary} onChange={set("expectedSalary")} />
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
            <Button type="submit" disabled={createCandidate.isPending}>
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
                    <div className="flex items-center gap-1" dir="ltr">
                      <Star className={`h-4 w-4 ${candidate.rating && candidate.rating > 0 ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} />
                      <span className="text-sm font-medium">{candidate.rating || 0}</span>
                    </div>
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
