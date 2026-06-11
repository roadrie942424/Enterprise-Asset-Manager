import { useState } from "react";
import {
  useListInterviews, getListInterviewsQueryKey,
  useCreateInterview, useUpdateInterview, useListCandidates,
} from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Calendar as CalendarIcon, Clock, Plus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

function getOutcomeBadge(outcome?: string | null) {
  switch (outcome) {
    case "passed": return <Badge className="bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400">اجتاز</Badge>;
    case "failed": return <Badge className="bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400">لم يجتز</Badge>;
    case "pending": return <Badge className="bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400">في الانتظار</Badge>;
    default: return <Badge variant="outline">مجدولة</Badge>;
  }
}

function AddInterviewDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const create = useCreateInterview();
  const { data: candidates } = useListCandidates();

  const [form, setForm] = useState({
    candidateId: "", scheduledDate: "", scheduledTime: "10:00",
    interviewerName: "", notes: "",
  });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.candidateId || !form.scheduledDate) return;

    const scheduledAt = new Date(`${form.scheduledDate}T${form.scheduledTime}:00`).toISOString();

    create.mutate(
      {
        data: {
          candidateId: parseInt(form.candidateId),
          scheduledAt,
          interviewerName: form.interviewerName || undefined,
          notes: form.notes || undefined,
        },
      },
      {
        onSuccess: () => {
          toast({ title: "تمت الجدولة", description: "تم جدولة المقابلة بنجاح" });
          queryClient.invalidateQueries({ queryKey: getListInterviewsQueryKey() });
          setForm({ candidateId: "", scheduledDate: "", scheduledTime: "10:00", interviewerName: "", notes: "" });
          onClose();
        },
        onError: () => toast({ title: "خطأ", description: "فشل في جدولة المقابلة", variant: "destructive" }),
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>جدولة مقابلة جديدة</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>المتقدم *</Label>
            <Select value={form.candidateId} onValueChange={(v) => setForm((f) => ({ ...f, candidateId: v }))}>
              <SelectTrigger>
                <SelectValue placeholder="اختر المتقدم" />
              </SelectTrigger>
              <SelectContent>
                {candidates?.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.fullName} — {c.jobTitle}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>تاريخ المقابلة *</Label>
              <Input type="date" value={form.scheduledDate} onChange={set("scheduledDate")} required />
            </div>
            <div className="space-y-1.5">
              <Label>الوقت</Label>
              <Input type="time" value={form.scheduledTime} onChange={set("scheduledTime")} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>القائم بالمقابلة</Label>
            <Input placeholder="اسم المسؤول" value={form.interviewerName} onChange={set("interviewerName")} />
          </div>
          <div className="space-y-1.5">
            <Label>ملاحظات</Label>
            <Textarea placeholder="أي تفاصيل إضافية..." value={form.notes} onChange={set("notes")} rows={2} />
          </div>
          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>إلغاء</Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? "جاري الجدولة..." : "جدولة المقابلة"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function UpdateOutcomeDialog({
  interview, open, onClose,
}: {
  interview: { id: number; candidateName?: string | null };
  open: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const update = useUpdateInterview();
  const [outcome, setOutcome] = useState<string>("");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    update.mutate(
      { id: interview.id, data: { outcome: outcome as any, notes: notes || undefined } },
      {
        onSuccess: () => {
          toast({ title: "تم التحديث", description: "تم تحديث نتيجة المقابلة" });
          queryClient.invalidateQueries({ queryKey: getListInterviewsQueryKey() });
          onClose();
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>تحديث نتيجة المقابلة</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <p className="text-sm text-muted-foreground">المتقدم: <span className="font-medium text-foreground">{interview.candidateName}</span></p>
          <div className="space-y-1.5">
            <Label>النتيجة *</Label>
            <Select value={outcome} onValueChange={setOutcome}>
              <SelectTrigger>
                <SelectValue placeholder="اختر النتيجة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="passed">اجتاز</SelectItem>
                <SelectItem value="failed">لم يجتز</SelectItem>
                <SelectItem value="pending">في الانتظار</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>ملاحظات</Label>
            <Textarea placeholder="ملاحظات عن المقابلة..." value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
          </div>
          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>إلغاء</Button>
            <Button type="submit" disabled={update.isPending || !outcome}>
              {update.isPending ? "جاري الحفظ..." : "حفظ"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Interviews() {
  const { data: interviews, isLoading } = useListInterviews({}, { query: { queryKey: getListInterviewsQueryKey() } });
  const [showAdd, setShowAdd] = useState(false);
  const [updateTarget, setUpdateTarget] = useState<{ id: number; candidateName?: string | null } | null>(null);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <AddInterviewDialog open={showAdd} onClose={() => setShowAdd(false)} />
      {updateTarget && (
        <UpdateOutcomeDialog
          interview={updateTarget}
          open={!!updateTarget}
          onClose={() => setUpdateTarget(null)}
        />
      )}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">المقابلات</h1>
          <p className="text-muted-foreground mt-1">جدول المقابلات وتقييماتها</p>
        </div>
        <Button onClick={() => setShowAdd(true)} className="gap-2">
          <Plus className="h-4 w-4" /> جدولة مقابلة
        </Button>
      </div>

      <div className="bg-card rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">المتقدم</TableHead>
              <TableHead className="text-right">الموعد</TableHead>
              <TableHead className="text-right">القائم بالمقابلة</TableHead>
              <TableHead className="text-right">الملاحظات</TableHead>
              <TableHead className="text-right">النتيجة</TableHead>
              <TableHead className="text-right">إجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">جاري التحميل...</TableCell>
              </TableRow>
            ) : !interviews?.length ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                  <div className="flex flex-col items-center gap-2">
                    <CalendarIcon className="h-8 w-8 opacity-20" />
                    <span>لا توجد مقابلات مجدولة</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              interviews.map((interview) => {
                const date = new Date(interview.scheduledAt);
                return (
                  <TableRow key={interview.id}>
                    <TableCell className="font-medium text-primary">
                      {interview.candidateName || `متقدم #${interview.candidateId}`}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col text-sm">
                        <span className="flex items-center gap-1.5">
                          <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground" />
                          {date.toLocaleDateString("ar-EG")}
                        </span>
                        <span className="flex items-center gap-1.5 text-muted-foreground mt-1">
                          <Clock className="h-3.5 w-3.5" />
                          {date.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>{interview.interviewerName || "-"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                      {interview.notes || "-"}
                    </TableCell>
                    <TableCell>{getOutcomeBadge(interview.outcome)}</TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setUpdateTarget({ id: interview.id, candidateName: interview.candidateName })}
                      >
                        تحديث النتيجة
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
