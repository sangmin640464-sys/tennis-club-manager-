import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  Users,
  Wallet,
  Trophy,
  Users2,
  Lock,
  KeyRound,
  LogOut,
  Download,
  Upload,
  RotateCcw,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useAdmin } from "@/contexts/admin-context";

export default function Settings() {
  const { isAdmin, login, logout, changePassword } = useAdmin();
  const [password, setPassword] = useState("");
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const { toast } = useToast();

  const handleLogin = () => {
    if (login(password)) {
      setPassword("");
      toast({ title: "관리자 모드에 접속했습니다" });
    } else {
      toast({ title: "비밀번호가 틀렸습니다", variant: "destructive" });
      setPassword("");
    }
  };

  const handleLogout = () => {
    logout();
    toast({ title: "관리자 모드에서 로그아웃했습니다" });
  };

  const handleChangePassword = () => {
    if (newPw !== confirmPw) {
      toast({ title: "새 비밀번호가 일치하지 않습니다", variant: "destructive" });
      return;
    }
    if (newPw.length < 4) {
      toast({ title: "비밀번호는 4자리 이상이어야 합니다", variant: "destructive" });
      return;
    }
    if (changePassword(currentPw, newPw)) {
      toast({ title: "비밀번호가 변경되었습니다" });
      setCurrentPw("");
      setNewPw("");
      setConfirmPw("");
    } else {
      toast({ title: "현재 비밀번호가 틀렸습니다", variant: "destructive" });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  if (!isAdmin) {
    return (
      <div className="pb-20 min-h-full bg-background">
        <div className="p-6 space-y-6 max-w-md mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold" data-testid="text-page-title">관리자 모드</h1>
              <p className="text-sm text-muted-foreground">비밀번호를 입력하세요</p>
            </div>
          </div>

          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col items-center gap-6">
                <div className="p-4 bg-primary/10 rounded-full">
                  <Lock className="h-12 w-12 text-primary" />
                </div>
                <div className="w-full space-y-4">
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="password"
                      placeholder="비밀번호 입력"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="pl-10"
                      data-testid="input-password"
                    />
                  </div>
                  <Button 
                    onClick={handleLogin} 
                    className="w-full"
                    data-testid="button-login"
                  >
                    접속
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-20 min-h-full bg-background">
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold" data-testid="text-page-title">관리자 모드</h1>
            <p className="text-sm text-muted-foreground">회원 정보 수정, 회비 납부 등 핵심 기능을 관리합니다</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Link href="/members">
            <Card className="hover-elevate cursor-pointer overflow-visible">
              <CardContent className="p-4 flex flex-col items-center text-center">
                <Users className="h-6 w-6 text-primary mb-2" />
                <span className="text-sm font-medium">회원 정보</span>
              </CardContent>
            </Card>
          </Link>
          <Link href="/payments">
            <Card className="hover-elevate cursor-pointer overflow-visible">
              <CardContent className="p-4 flex flex-col items-center text-center">
                <Wallet className="h-6 w-6 text-emerald-500 mb-2" />
                <span className="text-sm font-medium">회비 관리</span>
              </CardContent>
            </Card>
          </Link>
          <Link href="/team-match">
            <Card className="hover-elevate cursor-pointer overflow-visible">
              <CardContent className="p-4 flex flex-col items-center text-center">
                <Trophy className="h-6 w-6 text-violet-500 mb-2" />
                <span className="text-sm font-medium">단체전</span>
              </CardContent>
            </Card>
          </Link>
          <Link href="/monthly-meeting">
            <Card className="hover-elevate cursor-pointer overflow-visible">
              <CardContent className="p-4 flex flex-col items-center text-center">
                <Users2 className="h-6 w-6 text-pink-500 mb-2" />
                <span className="text-sm font-medium">월례회</span>
              </CardContent>
            </Card>
          </Link>
        </div>

        <Card className="mt-6">
          <CardContent className="p-4">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <KeyRound className="h-4 w-4" />
              비밀번호 변경
            </h3>
            <div className="space-y-3 max-w-sm">
              <Input
                type="password"
                placeholder="현재 비밀번호"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                data-testid="input-current-password"
              />
              <Input
                type="password"
                placeholder="새 비밀번호 (4자리 이상)"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                data-testid="input-new-password"
              />
              <Input
                type="password"
                placeholder="새 비밀번호 확인"
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                data-testid="input-confirm-password"
              />
              <Button 
                onClick={handleChangePassword}
                disabled={!currentPw || !newPw || !confirmPw}
                data-testid="button-change-password"
              >
                비밀번호 변경
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Download className="h-4 w-4" />
              데이터 백업
            </h3>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={async () => {
                  const res = await fetch("/api/backup");
                  const data = await res.json();
                  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `backup_${new Date().toISOString().slice(0,10)}.json`;
                  a.click();
                  toast({ title: "백업 파일이 다운로드되었습니다" });
                }}
                data-testid="button-export"
              >
                <Download className="h-4 w-4 mr-2" />
                내보내기 (Export)
              </Button>
              <Button
                variant="outline"
                onClick={() => document.getElementById("backup-file")?.click()}
                data-testid="button-import"
              >
                <Upload className="h-4 w-4 mr-2" />
                가져오기 (Import)
              </Button>
              <input
                id="backup-file"
                type="file"
                accept=".json"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const text = await file.text();
                  const data = JSON.parse(text);
                  const res = await fetch("/api/backup", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data),
                  });
                  const result = await res.json();
                  if (result.success) {
                    toast({ title: `회원 ${result.imported.members}명, 거래 ${result.imported.payments}건 복원됨` });
                  } else {
                    toast({ title: "복원 실패", variant: "destructive" });
                  }
                  e.target.value = "";
                }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <RotateCcw className="h-4 w-4" />
              포인트 관리
            </h3>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" data-testid="button-reset-points">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  연도별 포인트 초기화
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>정말 초기화하시겠습니까?</AlertDialogTitle>
                  <AlertDialogDescription>
                    모든 회원의 포인트가 0으로 초기화됩니다. 이 작업은 되돌릴 수 없습니다.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>취소</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={async () => {
                      await apiRequest("POST", "/api/members/reset-points");
                      toast({ title: "모든 회원의 포인트가 초기화되었습니다" });
                    }}
                  >
                    초기화
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>

        <div className="flex justify-center mt-8">
          <Button 
            variant="outline" 
            onClick={handleLogout}
            data-testid="button-logout"
          >
            <LogOut className="h-4 w-4 mr-2" />
            관리자 모드 종료
          </Button>
        </div>
      </div>
    </div>
  );
}
