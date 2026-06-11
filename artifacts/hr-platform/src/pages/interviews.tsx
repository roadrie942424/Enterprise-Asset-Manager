import { useListInterviews, getListInterviewsQueryKey } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarIcon, Clock, Plus, Video, MapPin } from "lucide-react";

export default function Interviews() {
  const { data: interviews, isLoading } = useListInterviews({}, { query: { queryKey: getListInterviewsQueryKey() } });

  const getOutcomeBadge = (outcome?: string | null) => {
    switch(outcome) {
      case 'passed': return <Badge className="bg-green-100 text-green-800 border-green-200">اجتاز</Badge>;
      case 'failed': return <Badge className="bg-red-100 text-red-800 border-red-200">لم يجتز</Badge>;
      case 'pending': return <Badge className="bg-amber-100 text-amber-800 border-amber-200">في الانتظار</Badge>;
      default: return <Badge variant="outline">مجدولة</Badge>;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">المقابلات</h1>
          <p className="text-muted-foreground mt-1">جدول المقابلات وتقييماتها</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" /> جدولة مقابلة
        </Button>
      </div>

      <div className="bg-card rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">المتقدم</TableHead>
              <TableHead className="text-right">الموعد</TableHead>
              <TableHead className="text-right">نوع المقابلة</TableHead>
              <TableHead className="text-right">القائم بالمقابلة</TableHead>
              <TableHead className="text-right">النتيجة</TableHead>
              <TableHead className="text-right">إجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">جاري التحميل...</TableCell>
              </TableRow>
            ) : interviews?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">لا توجد مقابلات مجدولة</TableCell>
              </TableRow>
            ) : (
              interviews?.map((interview) => {
                const date = new Date(interview.scheduledAt);
                return (
                  <TableRow key={interview.id}>
                    <TableCell className="font-medium text-primary">{interview.candidateName || `متقدم #${interview.candidateId}`}</TableCell>
                    <TableCell>
                      <div className="flex flex-col text-sm">
                        <span className="flex items-center gap-1.5"><CalendarIcon className="h-3.5 w-3.5 text-muted-foreground" /> {date.toLocaleDateString('ar-EG')}</span>
                        <span className="flex items-center gap-1.5 text-muted-foreground mt-1"><Clock className="h-3.5 w-3.5" /> {date.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                       <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                         {Math.random() > 0.5 ? <><Video className="h-4 w-4" /> مقابلة فيديو</> : <><MapPin className="h-4 w-4" /> في المقر</>}
                       </div>
                    </TableCell>
                    <TableCell>{interview.interviewerName || "-"}</TableCell>
                    <TableCell>{getOutcomeBadge(interview.outcome)}</TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm">تفاصيل</Button>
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