import { useState } from "react";
import { useListJobs, getListJobsQueryKey, useCreateJob, useUpdateJob } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Users, Clock, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

type JobForm = { title: string; department: string; description: string; isActive: boolean };

function JobDialog({
  open, onClose, initial, jobId,
}: {
  open: boolean;
  onClose: () => void;
  initial?: JobForm;
  jobId?: number;
}) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createJob = useCreateJob();
  const updateJob = useUpdateJob();

  const [form, setForm] = useState<JobForm>(
    initial ?? { title: "", department: "", description: "", isActive: true }
  );

  const set = (k: keyof JobForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const isEditing = !!jobId;
  const isPending = createJob.isPending || updateJob.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.department) return;

    const onSuccess = () => {
      toast({ title: isEditing ? "تم التعديل" : "تم الإضافة", description: isEditing ? "تم تعديل الوظيفة بنجاح" : "تم إضافة الوظيفة بنجاح" });
      queryClient.invalidateQueries({ queryKey: getListJobsQueryKey() });
      onClose();
    };
    const onError = () => toast({ title: "خطأ", description: "فشلت العملية", variant: "destructive" });

    if (isEditing) {
      updateJob.mutate({ id: jobId, data: form }, { onSuccess, onError });
    } else {
      createJob.mutate({ data: form }, { onSuccess, onError });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "تعديل الوظيفة" : "إضافة وظيفة جديدة"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>مسمى الوظيفة *</Label>
            <Input placeholder="مثال: مهندس موقع" value={form.title} onChange={set("title")} required />
          </div>
          <div className="space-y-1.5">
            <Label>القسم *</Label>
            <Input placeholder="مثال: الهندسة" value={form.department} onChange={set("department")} required />
          </div>
          <div className="space-y-1.5">
            <Label>الوصف</Label>
            <Textarea placeholder="وصف مختصر للوظيفة ومتطلباتها..." value={form.description} onChange={set("description")} rows={3} />
          </div>
          <div className="flex items-center gap-3">
            <input
              id="isActive"
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              className="h-4 w-4 rounded border-border accent-primary"
            />
            <Label htmlFor="isActive" className="cursor-pointer">الوظيفة نشطة (مفتوحة للتقديم)</Label>
          </div>
          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>إلغاء</Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "جاري الحفظ..." : isEditing ? "حفظ التعديلات" : "إضافة الوظيفة"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Jobs() {
  const { data: jobs, isLoading } = useListJobs({ query: { queryKey: getListJobsQueryKey() } });
  const [showAdd, setShowAdd] = useState(false);
  const [editJob, setEditJob] = useState<{ id: number; form: JobForm } | null>(null);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <JobDialog open={showAdd} onClose={() => setShowAdd(false)} />
      {editJob && (
        <JobDialog
          open={!!editJob}
          onClose={() => setEditJob(null)}
          initial={editJob.form}
          jobId={editJob.id}
        />
      )}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">الوظائف المتاحة</h1>
          <p className="text-muted-foreground mt-1">إدارة الشواغر الوظيفية والأقسام</p>
        </div>
        <Button onClick={() => setShowAdd(true)} className="gap-2">
          <Plus className="h-4 w-4" /> إضافة وظيفة
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-48 rounded-xl bg-card border animate-pulse" />
          ))}
        </div>
      ) : !jobs?.length ? (
        <div className="text-center py-16 text-muted-foreground border-2 border-dashed rounded-xl">
          <div className="flex flex-col items-center gap-2">
            <Plus className="h-10 w-10 opacity-20" />
            <p>لا توجد وظائف حتى الآن. أضف أول وظيفة للبدء.</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <Card key={job.id} className="hover:border-primary/50 transition-colors group">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <Badge
                    variant={job.isActive ? "default" : "secondary"}
                    className={job.isActive ? "bg-green-100 text-green-800 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400" : ""}
                  >
                    {job.isActive ? "نشط" : "مغلق"}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
                    onClick={() =>
                      setEditJob({
                        id: job.id,
                        form: {
                          title: job.title,
                          department: job.department,
                          description: job.description ?? "",
                          isActive: job.isActive,
                        },
                      })
                    }
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <CardTitle className="text-xl mt-2">{job.title}</CardTitle>
                <div className="text-sm text-muted-foreground">{job.department}</div>
              </CardHeader>
              <CardContent className="pb-2">
                <p className="text-sm text-muted-foreground line-clamp-2 min-h-[2.5rem]">
                  {job.description || "لا يوجد وصف لهذه الوظيفة."}
                </p>
              </CardContent>
              <CardFooter className="pt-4 border-t flex justify-between text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Users className="h-4 w-4" />
                  <span>{job.candidateCount ?? 0} متقدم</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  <span>{new Date(job.createdAt).toLocaleDateString("ar-EG")}</span>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
