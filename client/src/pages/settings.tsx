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
} from "lucide-react";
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
