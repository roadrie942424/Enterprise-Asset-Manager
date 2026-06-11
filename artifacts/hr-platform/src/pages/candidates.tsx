import { useState } from "react";
import { useListCandidates, getListCandidatesQueryKey } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/status-badge";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Search, Filter, Star } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Candidates() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const queryParams = { 
    search: search || undefined, 
    status: statusFilter !== "all" ? statusFilter : undefined 
  };
  
  const { data: candidates, isLoading } = useListCandidates(queryParams, {
    query: { queryKey: getListCandidatesQueryKey(queryParams) }
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">المتقدمون</h1>
          <p className="text-muted-foreground mt-1">إدارة السير الذاتية والمتقدمين للوظائف</p>
        </div>
        <Button>إضافة متقدم جديد</Button>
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
        <Button variant="outline" size="icon">
          <Filter className="h-4 w-4" />
        </Button>
      </div>

      <div className="bg-card rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">المتقدم</TableHead>
              <TableHead className="text-right">الوظيفة المتقدم لها</TableHead>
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
            ) : candidates?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">لا يوجد نتائج</TableCell>
              </TableRow>
            ) : (
              candidates?.map((candidate) => (
                <TableRow key={candidate.id} className="hover:bg-muted/50 cursor-pointer group">
                  <TableCell>
                    <Link href={`/candidates/${candidate.id}`}>
                      <div className="font-semibold text-primary group-hover:underline">{candidate.fullName}</div>
                      <div className="text-xs text-muted-foreground">{candidate.email}</div>
                    </Link>
                  </TableCell>
                  <TableCell>{candidate.jobTitle}</TableCell>
                  <TableCell>{candidate.yearsOfExperience} سنوات</TableCell>
                  <TableCell>{candidate.city || '-'}</TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Star className={`h-4 w-4 ${candidate.rating && candidate.rating > 0 ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} />
                      <span className="mr-1 text-sm font-medium">{candidate.rating || 0}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={candidate.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {new Date(candidate.appliedAt).toLocaleDateString('ar-EG')}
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