import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, SlidersHorizontal } from "lucide-react";
import { Label } from "@/components/ui/label";

export default function AdvancedSearch() {
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearching(true);
    setTimeout(() => setIsSearching(false), 1000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">البحث المتقدم</h1>
        <p className="text-muted-foreground mt-1">البحث الدقيق في قاعدة بيانات السير الذاتية</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSearch} className="space-y-6">
            <div className="relative">
              <Search className="absolute right-3 top-3 h-5 w-5 text-muted-foreground" />
              <Input 
                placeholder="ابحث عن مهارات، مسميات وظيفية، كلمات مفتاحية في الملخص..." 
                className="pr-10 py-6 text-lg"
              />
            </div>
            
            <div className="grid md:grid-cols-3 gap-6 pt-4 border-t">
              <div className="space-y-2">
                <Label>المدينة</Label>
                <Input placeholder="أدخل اسم المدينة" />
              </div>
              <div className="space-y-2">
                <Label>سنوات الخبرة (الحد الأدنى)</Label>
                <Input type="number" min="0" placeholder="مثال: 3" />
              </div>
              <div className="space-y-2">
                <Label>التقييم (الحد الأدنى)</Label>
                <Input type="number" min="1" max="5" placeholder="مثال: 4" />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" className="gap-2">
                 <SlidersHorizontal className="h-4 w-4" /> إعادة ضبط
              </Button>
              <Button type="submit" disabled={isSearching} className="w-32">
                {isSearching ? "جاري البحث..." : "بحث"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Results placeholder */}
      {isSearching ? (
         <div className="text-center py-12 animate-pulse text-muted-foreground">جاري البحث في قاعدة البيانات...</div>
      ) : (
         <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
           أدخل معايير البحث لعرض النتائج
         </div>
      )}
    </div>
  );
}