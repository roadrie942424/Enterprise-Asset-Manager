import { Badge } from "@/components/ui/badge";
import { CandidateStatus } from "@workspace/api-client-react";

export function StatusBadge({ status, className }: { status: CandidateStatus | string, className?: string }) {
  const statusConfig: Record<string, { label: string, className: string }> = {
    new: { label: "جديد", className: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 border-blue-200" },
    reviewing: { label: "قيد المراجعة", className: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300 border-amber-200" },
    interviewed: { label: "تمت المقابلة", className: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300 border-purple-200" },
    qualified: { label: "مؤهل", className: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 border-green-200" },
    rejected: { label: "مرفوض", className: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300 border-red-200" },
    hired: { label: "تم التعيين", className: "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300 border-teal-200" },
  };

  const config = statusConfig[status] || { label: status, className: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300" };

  return (
    <Badge variant="outline" className={`${config.className} ${className || ""}`}>
      {config.label}
    </Badge>
  );
}