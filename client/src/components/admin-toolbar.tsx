import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAdminMode } from "@/contexts/admin-mode";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Save, X, Shield, Loader2 } from "lucide-react";

export function AdminToolbar() {
  const {
    isAdminMode,
    exitAdminMode,
    hasUnsavedChanges,
    memberEdits,
    clearPendingChanges,
  } = useAdminMode();
  const { toast } = useToast();

  const saveMutation = useMutation({
    mutationFn: async () => {
      const updates: { id: string; data: any }[] = [];
      memberEdits.forEach((data, id) => {
        updates.push({ id, data });
      });

      if (updates.length === 0) {
        return { success: true };
      }

      return apiRequest("POST", "/api/admin/batch-save", { memberUpdates: updates });
    },
    onSuccess: () => {
      clearPendingChanges();
      queryClient.invalidateQueries({ queryKey: ["/api/members"] });
      toast({ title: "저장 완료", description: "모든 변경사항이 저장되었습니다." });
    },
    onError: () => {
      toast({ title: "저장 실패", description: "변경사항 저장 중 오류가 발생했습니다.", variant: "destructive" });
    },
  });

  const handleSave = () => {
    saveMutation.mutate();
  };

  const handleExit = () => {
    if (hasUnsavedChanges) {
      if (!confirm("저장하지 않은 변경사항이 있습니다. 정말 나가시겠습니까?")) {
        return;
      }
    }
    exitAdminMode();
  };

  if (!isAdminMode) return null;

  return (
    <div className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-full shadow-lg">
      <Shield className="h-4 w-4" />
      <span className="text-sm font-medium">관리자 모드</span>
      {hasUnsavedChanges && (
        <Badge variant="secondary" className="text-xs">
          {memberEdits.size}개 수정됨
        </Badge>
      )}
      <Button
        size="sm"
        variant="secondary"
        onClick={handleSave}
        disabled={!hasUnsavedChanges || saveMutation.isPending}
        className="ml-2"
        data-testid="button-admin-save"
      >
        {saveMutation.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        <span className="ml-1">저장</span>
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={handleExit}
        className="text-primary-foreground hover:bg-primary-foreground/20"
        data-testid="button-admin-exit"
      >
        <X className="h-4 w-4" />
        <span className="ml-1">나가기</span>
      </Button>
    </div>
  );
}
