import { useListJobs, getListJobsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Users, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Jobs() {
  const { data: jobs, isLoading } = useListJobs({ query: { queryKey: getListJobsQueryKey() } });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">الوظائف المتاحة</h1>
          <p className="text-muted-foreground mt-1">إدارة الشواغر الوظيفية والأقسام</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" /> إضافة وظيفة
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1,2,3,4].map(i => <div key={i} className="h-48 rounded-xl bg-card border animate-pulse" />)}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {jobs?.map((job) => (
            <Card key={job.id} className="hover:border-primary/50 transition-colors group">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <Badge variant={job.isActive ? "default" : "secondary"} className={job.isActive ? "bg-green-100 text-green-800 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400" : ""}>
                    {job.isActive ? "نشط" : "مغلق"}
                  </Badge>
                  <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8">
                    <span className="sr-only">تعديل</span>
                    <span className="text-xl leading-none -mt-2">...</span>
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
                  <span>{job.candidateCount || 0} متقدم</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  <span>{new Date(job.createdAt).toLocaleDateString('ar-EG')}</span>
                </div>
              </CardFooter>
            </Card>
          ))}
          {(!jobs || jobs.length === 0) && (
            <div className="col-span-full text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
              لا توجد وظائف متاحة حالياً. قم بإضافة وظيفة جديدة للبدء.
            </div>
          )}
        </div>
      )}
    </div>
  );
}