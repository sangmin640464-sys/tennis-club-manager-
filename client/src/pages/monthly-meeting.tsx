import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Plus, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function MonthlyMeeting() {
  return (
    <div className="min-h-full bg-background pb-20">
      <div className="container max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-xl font-bold">월례회 관리</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5" />
              월례회 조 편성
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12 text-muted-foreground">
              <Heart className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p className="mb-4">아직 등록된 월례회가 없습니다.</p>
              <Button data-testid="button-add-monthly-meeting">
                <Plus className="h-4 w-4 mr-2" />
                월례회 추가
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
