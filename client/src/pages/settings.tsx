import { useState, useRef } from "react";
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
  Database,
  Loader2,
} from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useAdmin } from "@/contexts/admin-context";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { BackupData } from "@shared/schema";

export default function Settings() {
  const { isAdmin, login, logout, changePassword } = useAdmin();
  const [password, setPassword] = useState("");
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [isBackingUp, setIsBackingUp] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const memberFileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const restoreMutation = useMutation({
    mutationFn: async (data: BackupData) => {
      const res = await apiRequest("POST", "/api/admin/restore", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast({ title: "데이터 복구가 완료되었습니다" });
    },
    onError: () => {
      toast({ title: "데이터 복구 중 오류가 발생했습니다", variant: "destructive" });
    },
  });

  const memberImportMutation = useMutation({
    mutationFn: async (members: any[]) => {
      const res = await apiRequest("POST", "/api/admin/import-members", { members });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/members"] });
      toast({ title: `${data.count || 0}명의 회원이 추가되었습니다` });
    },
    onError: () => {
      toast({ title: "회원 추가 중 오류가 발생했습니다", variant: "destructive" });
    },
  });

  const handleBackup = async () => {
    setIsBackingUp(true);
    try {
      const res = await fetch("/api/admin/backup");
      if (!res.ok) {
        throw new Error("Backup API failed");
      }
      const data = await res.json();
      if (!data.version || !data.members) {
        throw new Error("Invalid backup data from server");
      }
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const timestamp = new Date().toISOString().split("T")[0];
      a.href = url;
      a.download = `beomseocorp_backup_${timestamp}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast({ title: "백업 파일이 다운로드되었습니다" });
    } catch {
      toast({ title: "백업 중 오류가 발생했습니다", variant: "destructive" });
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 파일 크기 확인 (100MB)
    if (file.size > 100 * 1024 * 1024) {
      toast({ title: "파일 크기가 100MB를 초과합니다", variant: "destructive" });
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string) as BackupData;
        if (!data.version || !data.members || !data.payments) {
          toast({ title: "유효하지 않은 백업 파일입니다", variant: "destructive" });
          return;
        }
        if (confirm(`${data.members.length}명의 회원 데이터와 ${data.payments.length}건의 결제 데이터를 복구하시겠습니까?\n\n기존 데이터가 모두 삭제됩니다.`)) {
          restoreMutation.mutate(data);
        }
      } catch {
        toast({ title: "파일 읽기 오류가 발생했습니다", variant: "destructive" });
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleMemberImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 파일 크기 확인 (50MB)
    if (file.size > 50 * 1024 * 1024) {
      toast({ title: "파일 크기가 50MB를 초과합니다", variant: "destructive" });
      if (memberFileInputRef.current) {
        memberFileInputRef.current.value = "";
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        let members: any[] = [];
        
        // 백업 파일 형식인 경우
        if (data.members && Array.isArray(data.members)) {
          members = data.members;
        }
        // 직접 members 배열인 경우
        else if (Array.isArray(data)) {
          members = data;
        }
        else {
          toast({ title: "유효하지 않은 파일 형식입니다. members 배열이 필요합니다.", variant: "destructive" });
          return;
        }

        if (members.length === 0) {
          toast({ title: "추가할 회원이 없습니다", variant: "destructive" });
          return;
        }

        if (confirm(`${members.length}명의 회원을 추가하시겠습니까?`)) {
          memberImportMutation.mutate(members);
        }
      } catch (error) {
        console.error("파일 파싱 오류:", error);
        toast({ title: "파일 읽기 오류가 발생했습니다", variant: "destructive" });
      }
    };
    reader.readAsText(file);
    if (memberFileInputRef.current) {
      memberFileInputRef.current.value = "";
    }
  };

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
              <Users className="h-4 w-4" />
              회원 일괄 추가
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              JSON 파일로 회원을 일괄 추가할 수 있습니다. 파일 형식은 백업 파일의 members 배열과 동일합니다.
            </p>
            <div className="flex flex-wrap gap-3">
              <input
                type="file"
                accept=".json"
                onChange={handleMemberImport}
                ref={memberFileInputRef}
                className="hidden"
                data-testid="input-member-file"
              />
              <Button
                variant="outline"
                onClick={() => memberFileInputRef.current?.click()}
                disabled={memberImportMutation.isPending}
                data-testid="button-member-import"
              >
                {memberImportMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4 mr-2" />
                )}
                회원 파일 추가
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Database className="h-4 w-4" />
              데이터 백업/복구
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              모든 회원, 결제, 단체전, 월례회 데이터를 JSON 파일로 백업하거나 복구할 수 있습니다. (최대 100MB)
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={handleBackup}
                disabled={isBackingUp}
                data-testid="button-backup-export"
              >
                {isBackingUp ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Download className="h-4 w-4 mr-2" />
                )}
                데이터 백업
              </Button>
              <input
                type="file"
                accept=".json"
                onChange={handleRestore}
                ref={fileInputRef}
                className="hidden"
                data-testid="input-backup-file"
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={restoreMutation.isPending}
                data-testid="button-backup-restore"
              >
                {restoreMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4 mr-2" />
                )}
                데이터 복구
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
