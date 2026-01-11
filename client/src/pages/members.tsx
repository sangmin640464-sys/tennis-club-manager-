import { useState, useMemo, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Plus,
  Save,
  Lock,
  Printer,
  ArrowUpDown,
  Users,
  Home,
  Pencil,
  Trash2,
  MessageSquare,
  Star,
} from "lucide-react";
import { Link } from "wouter";
import { useAdmin } from "@/contexts/admin-context";
import type { Member, InsertMember } from "@shared/schema";

const ROLE_OPTIONS = [
  "회장", "부회장", 
  "총무(남)1", "총무(남)2", "총무(여)1", "총무(여)2",
  "경기이사1", "경기이사2", "경기이사3",
  "홍보이사1", "홍보이사2",
  "관리이사1", "관리이사2",
  "고문", "명예고문", "자문",
  "회원"
];

const ROLE_ORDER: Record<string, number> = {
  "회장": 1, "부회장": 2,
  "총무(남)1": 3, "총무(남)2": 4, "총무(여)1": 5, "총무(여)2": 6,
  "경기이사1": 7, "경기이사2": 8, "경기이사3": 9,
  "홍보이사1": 10, "홍보이사2": 11,
  "관리이사1": 12, "관리이사2": 13,
  "고문": 14, "명예고문": 15, "자문": 16,
  "회원": 100
};
const PAYMENT_METHOD_OPTIONS = ["1년완납", "자동이체", "미정", "지원"];
const STATUS_OPTIONS = ["납입중", "1년 완납(33만원)", "1년 완납(55만원)", "1년 완납(부부)", "1년 완납(지원)", "병가", "휴회"];

const STATUS_AMOUNT_MAP: Record<string, number> = {
  "1년 완납(33만원)": 330000,
  "1년 완납(55만원)": 550000,
  "1년 완납(부부)": 550000,
  "1년 완납(지원)": 0,
};

const memberSchema = z.object({
  name: z.string().min(1, "이름을 입력해주세요"),
  role: z.string().min(1, "직책을 선택해주세요"),
  phone: z.string().min(1, "전화번호를 입력해주세요"),
  birthYear: z.string().min(4, "출생년도를 입력해주세요"),
  points: z.coerce.number().default(0),
  paymentMethod: z.string().min(1, "납부 방식을 선택해주세요"),
  unpaidAmount: z.coerce.number().default(0),
  status: z.string().min(1, "상태를 선택해주세요"),
});

type MemberFormValues = z.infer<typeof memberSchema>;

function MemberFormDialog({
  member,
  open,
  onOpenChange,
}: {
  member?: Member;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const isEditing = !!member;

  const getDefaultValues = (): MemberFormValues => {
    if (member) {
      return {
        name: member.name,
        role: member.role,
        phone: member.phone,
        birthYear: member.birthYear,
        points: member.points,
        paymentMethod: member.paymentMethod,
        unpaidAmount: member.unpaidAmount,
        status: member.status,
      };
    }
    return {
      name: "",
      role: "회원",
      phone: "",
      birthYear: "",
      points: 0,
      paymentMethod: "자동이체",
      unpaidAmount: 0,
      status: "납입중",
    };
  };

  const form = useForm<MemberFormValues>({
    resolver: zodResolver(memberSchema),
    defaultValues: getDefaultValues(),
  });

  useEffect(() => {
    if (open) {
      form.reset(getDefaultValues());
    }
  }, [open, member]);

  const createMember = useMutation({
    mutationFn: async (data: InsertMember) => {
      return apiRequest("POST", "/api/members", data);
    },
    onSuccess: (_, data) => {
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ["/api/members"] });
      
      // 완납 상태로 회원이 추가된 경우 회비 목록도 새로고침
      if (data.status && STATUS_AMOUNT_MAP[data.status] !== undefined) {
        queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
        toast({ 
          title: "회원이 추가되었습니다", 
          description: "회비 관리에 자동으로 반영되었습니다." 
        });
      } else {
        toast({ title: "회원이 추가되었습니다" });
      }
    },
    onError: () => {
      toast({ title: "회원 추가에 실패했습니다", variant: "destructive" });
    },
  });

  const updateMember = useMutation({
    mutationFn: async (data: InsertMember) => {
      return apiRequest("PATCH", `/api/members/${member?.id}`, data);
    },
    onSuccess: () => {
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ["/api/members"] });
      toast({ title: "회원 정보가 수정되었습니다" });
    },
    onError: () => {
      toast({ title: "회원 수정에 실패했습니다", variant: "destructive" });
    },
  });

  const createPayment = useMutation({
    mutationFn: async (paymentData: { memberId: string; amount: number; description: string }) => {
      return apiRequest("POST", "/api/payments", {
        memberId: paymentData.memberId,
        amount: paymentData.amount,
        flow: "income",
        category: "월회비",
        type: "membership",
        status: "paid",
        date: new Date().toISOString().split("T")[0],
        description: paymentData.description,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      toast({ title: "완납 수입이 자동으로 등록되었습니다" });
    },
  });

  const onSubmit = async (data: MemberFormValues) => {
    if (isEditing && member) {
      const originalStatus = member.status;
      const newStatus = data.status;
      
      await updateMember.mutateAsync(data as InsertMember);
      
      if (originalStatus !== newStatus && STATUS_AMOUNT_MAP[newStatus] !== undefined) {
        const amount = STATUS_AMOUNT_MAP[newStatus];
        if (amount > 0) {
          createPayment.mutate({
            memberId: member.id,
            amount,
            description: `${data.name} ${newStatus}`,
          });
        }
      }
    } else {
      createMember.mutate(data as InsertMember);
    }
  };

  const isPending = createMember.isPending || updateMember.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "회원 정보 수정" : "회원 추가"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>이름</FormLabel>
                    <FormControl>
                      <Input placeholder="홍길동" {...field} data-testid="input-member-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>직책</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-member-role">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ROLE_OPTIONS.map((role) => (
                          <SelectItem key={role} value={role}>
                            {role}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>연락처</FormLabel>
                    <FormControl>
                      <Input placeholder="010-1234-5678" {...field} data-testid="input-member-phone" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="birthYear"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>출생년도</FormLabel>
                    <FormControl>
                      <Input placeholder="1970" {...field} data-testid="input-member-birthyear" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="paymentMethod"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>납부 방식</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-payment-method">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {PAYMENT_METHOD_OPTIONS.map((method) => (
                          <SelectItem key={method} value={method}>
                            {method}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="unpaidAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>미납금</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="0" {...field} data-testid="input-unpaid-amount" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>상태</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-member-status">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {STATUS_OPTIONS.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                취소
              </Button>
              <Button type="submit" disabled={isPending} data-testid="button-submit-member">
                {isPending ? "저장 중..." : isEditing ? "수정" : "추가"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

type SortMode = "name" | "age" | "points" | "default";

export default function Members() {
  const { isAdmin } = useAdmin();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sortMode, setSortMode] = useState<SortMode>("name");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | undefined>();
  const [viewingMember, setViewingMember] = useState<Member | undefined>();
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: members = [], isLoading } = useQuery<Member[]>({
    queryKey: ["/api/members"],
  });

  const updateMember = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertMember> }) => {
      const existingMember = members.find((m) => m.id === id);
      if (!existingMember) throw new Error("Member not found");
      return apiRequest("PATCH", `/api/members/${id}`, { ...existingMember, ...data });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/members"] });
      
      // 납입 관련 변경 시 회비 목록도 새로고침
      const existingMember = members.find((m) => m.id === variables.id);
      if (existingMember) {
        const originalUnpaid = existingMember.unpaidAmount || 0;
        const newUnpaid = variables.data.unpaidAmount !== undefined ? variables.data.unpaidAmount : originalUnpaid;
        const originalStatus = existingMember.status;
        const newStatus = variables.data.status || originalStatus;
        
        // 미납금이 0이 되었거나 완납 상태로 변경된 경우 회비 목록 새로고침
        if ((newUnpaid === 0 && originalUnpaid > 0) || 
            (newStatus !== originalStatus && STATUS_AMOUNT_MAP[newStatus] !== undefined)) {
          queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
          toast({ 
            title: "회비 관리에 자동으로 반영되었습니다", 
            description: "회비 관리 페이지에서 확인할 수 있습니다." 
          });
        }
      }
    },
    onError: () => {
      toast({ title: "수정에 실패했습니다", variant: "destructive" });
    },
  });

  const deleteMember = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/members/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/members"] });
      toast({ title: "회원이 삭제되었습니다" });
    },
    onError: () => {
      toast({ title: "삭제에 실패했습니다", variant: "destructive" });
    },
  });

  const handleEditMember = (member: Member) => {
    setEditingMember(member);
    setDialogOpen(true);
  };

  const handleViewMember = (member: Member) => {
    setViewingMember(member);
    setViewDialogOpen(true);
  };

  const handleDeleteMember = (member: Member) => {
    if (window.confirm(`${member.name} 회원을 삭제하시겠습니까?`)) {
      deleteMember.mutate(member.id);
    }
  };

  const sortedMembers = useMemo(() => {
    const sorted = [...members];
    if (sortMode === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name, "ko"));
    } else if (sortMode === "age") {
      sorted.sort((a, b) => parseInt(a.birthYear) - parseInt(b.birthYear));
    } else if (sortMode === "points") {
      sorted.sort((a, b) => b.points - a.points);
    } else if (sortMode === "default") {
      sorted.sort((a, b) => {
        const orderA = ROLE_ORDER[a.role] ?? 99;
        const orderB = ROLE_ORDER[b.role] ?? 99;
        return orderA - orderB;
      });
    }
    return sorted;
  }, [members, sortMode]);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(sortedMembers.map((m) => m.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    const newSet = new Set(selectedIds);
    if (checked) {
      newSet.add(id);
    } else {
      newSet.delete(id);
    }
    setSelectedIds(newSet);
  };

  const handleInlineChange = (id: string, field: keyof InsertMember, value: string | number) => {
    updateMember.mutate({ id, data: { [field]: value } });
  };

  const handleDialogClose = (open: boolean) => {
    setDialogOpen(open);
    if (!open) {
      setEditingMember(undefined);
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    const executives = ["회장", "부회장", "총무", "경기이사", "홍보이사", "관리이사"];
    if (executives.some(exec => role.includes(exec))) return "default";
    return "outline";
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("ko-KR").format(amount) + "원";
  };

  const handlePrint = () => {
    const today = new Date();
    const dateStr = `${today.getFullYear()}년 ${String(today.getMonth() + 1).padStart(2, '0')}월 ${String(today.getDate()).padStart(2, '0')}일`;
    
    const half = Math.ceil(sortedMembers.length / 2);
    const leftColumn = sortedMembers.slice(0, half);
    const rightColumn = sortedMembers.slice(half);

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>범서 테니스 클럽 회원 명부</title>
        <style>
          @page { size: A4; margin: 15mm; }
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: 'Pretendard Variable', -apple-system, BlinkMacSystemFont, sans-serif;
            font-size: 11px;
            line-height: 1.4;
          }
          .header { text-align: center; margin-bottom: 20px; }
          .header h1 { font-size: 24px; font-weight: 700; margin-bottom: 4px; }
          .header h2 { font-size: 14px; font-weight: 500; color: #666; }
          .date { text-align: right; font-size: 10px; color: #666; margin-bottom: 10px; }
          .container { display: flex; gap: 20px; }
          .column { flex: 1; }
          table { width: 100%; border-collapse: collapse; }
          th, td { 
            border: 1px solid #ddd; 
            padding: 6px 8px; 
            text-align: left;
          }
          th { 
            background: #f5f5f5; 
            font-weight: 600;
            font-size: 10px;
          }
          td { font-size: 10px; }
          .no { width: 30px; text-align: center; }
          .name { width: 60px; }
          .phone { width: 100px; }
          .role { width: 60px; text-align: center; }
          @media print {
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>범서 테니스 클럽</h1>
          <h2>회원 명부</h2>
        </div>
        <div class="date">출력일: ${dateStr}</div>
        <div class="container">
          <div class="column">
            <table>
              <thead>
                <tr>
                  <th class="no">NO.</th>
                  <th class="name">이름</th>
                  <th class="phone">연락처</th>
                  <th class="role">직책</th>
                </tr>
              </thead>
              <tbody>
                ${leftColumn.map((m, i) => `
                  <tr>
                    <td class="no">${i + 1}</td>
                    <td class="name">${m.name}</td>
                    <td class="phone">${m.phone}</td>
                    <td class="role">${m.role}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="column">
            <table>
              <thead>
                <tr>
                  <th class="no">NO.</th>
                  <th class="name">이름</th>
                  <th class="phone">연락처</th>
                  <th class="role">직책</th>
                </tr>
              </thead>
              <tbody>
                ${rightColumn.map((m, i) => `
                  <tr>
                    <td class="no">${half + i + 1}</td>
                    <td class="name">${m.name}</td>
                    <td class="phone">${m.phone}</td>
                    <td class="role">${m.role}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.onload = () => {
        printWindow.print();
      };
    }
  };

  const allSelected = sortedMembers.length > 0 && selectedIds.size === sortedMembers.length;

  const handleBulkSms = () => {
    const selectedMembers = members.filter(m => selectedIds.has(m.id));
    if (selectedMembers.length === 0) {
      toast({ title: "선택된 회원이 없습니다", variant: "destructive" });
      return;
    }
    const phoneNumbers = selectedMembers.map(m => m.phone).join(',');
    window.location.href = `sms:${phoneNumbers}`;
  };

  return (
    <div className="min-h-full bg-background">
      <div className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold tracking-tight text-center sm:text-left" data-testid="text-page-title">
            범서클럽 회원 명부
          </h1>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 sm:gap-3">
            {selectedIds.size > 0 && (
              <Button 
                variant="default" 
                size="sm" 
                className="text-xs sm:text-sm bg-primary"
                onClick={handleBulkSms}
                data-testid="button-bulk-sms"
              >
                <MessageSquare className="h-4 w-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">선택 회원 문자 ({selectedIds.size}명)</span>
                <span className="sm:hidden">문자 ({selectedIds.size})</span>
              </Button>
            )}
            <Button variant="outline" size="sm" className="text-xs sm:text-sm" data-testid="button-save-lock">
              <Save className="h-4 w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">저장 & 잠금</span>
              <span className="sm:hidden">저장</span>
            </Button>
            <Button variant="outline" size="sm" className="text-xs sm:text-sm" onClick={handlePrint} data-testid="button-print">
              <Printer className="h-4 w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">명부 출력</span>
              <span className="sm:hidden">출력</span>
            </Button>
            {isAdmin && (
              <Button size="sm" className="text-xs sm:text-sm" onClick={() => setDialogOpen(true)} data-testid="button-add-member">
                <Plus className="h-4 w-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">회원 추가</span>
                <span className="sm:hidden">추가</span>
              </Button>
            )}
          </div>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="flex items-center justify-center sm:justify-end gap-1 sm:gap-2 p-2 sm:p-5 border-b overflow-x-auto">
              <Button
                variant={sortMode === "name" ? "default" : "outline"}
                size="sm"
                className="text-[10px] sm:text-sm px-2 sm:px-3 flex-shrink-0"
                onClick={() => setSortMode("name")}
                data-testid="button-sort-name"
              >
                가나다순
              </Button>
              <Button
                variant={sortMode === "age" ? "default" : "outline"}
                size="sm"
                className="text-[10px] sm:text-sm px-2 sm:px-3 flex-shrink-0"
                onClick={() => setSortMode("age")}
                data-testid="button-sort-age"
              >
                나이순
              </Button>
              <Button
                variant={sortMode === "points" ? "default" : "outline"}
                size="sm"
                className="text-[10px] sm:text-sm px-2 sm:px-3 flex-shrink-0"
                onClick={() => setSortMode("points")}
                data-testid="button-sort-points"
              >
                포인트순
              </Button>
              <Button
                variant={sortMode === "default" ? "default" : "outline"}
                size="sm"
                className="text-[10px] sm:text-sm px-2 sm:px-3 flex-shrink-0"
                onClick={() => setSortMode("default")}
                data-testid="button-sort-default"
              >
                집행부
              </Button>
            </div>

            {isLoading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : sortedMembers.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <Users className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">등록된 회원이 없습니다</p>
              </div>
            ) : (
              <>
                {/* Mobile List View - Compact 1 line per member */}
                <div className="lg:hidden divide-y">
                  <div className="flex items-center gap-2 px-3 py-2 bg-muted/30">
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={handleSelectAll}
                      className="h-4 w-4 flex-shrink-0"
                      data-testid="checkbox-mobile-select-all"
                    />
                    <span className="text-xs font-medium text-muted-foreground">
                      전체 선택 ({selectedIds.size}/{sortedMembers.length})
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    {sortedMembers.map((member, index) => (
                      <div
                        key={member.id}
                        className="flex items-center gap-2 px-3 py-2 min-w-max"
                        data-testid={`card-member-${member.id}`}
                      >
                        <Checkbox
                          checked={selectedIds.has(member.id)}
                          onCheckedChange={(checked) =>
                            handleSelectOne(member.id, checked as boolean)
                          }
                          className="h-4 w-4 flex-shrink-0"
                        />
                        <span className="text-xs text-muted-foreground w-6 text-center flex-shrink-0">{index + 1}</span>
                        <button
                          onClick={() => handleViewMember(member)}
                          className="font-medium text-sm min-w-[60px] text-left hover:text-primary transition-colors cursor-pointer flex-shrink-0"
                        >
                          {member.name}
                        </button>
                        <Badge variant={getRoleBadgeVariant(member.role)} className="text-[10px] px-1.5 py-0 flex-shrink-0 whitespace-nowrap">
                          {member.role}
                        </Badge>
                        <span className="text-xs text-muted-foreground min-w-[100px] flex-shrink-0">{member.phone}</span>
                        <span className="text-xs font-medium text-primary w-10 text-right flex-shrink-0">{member.points}p</span>
                        <Badge 
                          variant={member.status.includes("완납") ? "secondary" : "outline"}
                          className="text-[10px] px-1.5 py-0 flex-shrink-0 whitespace-nowrap"
                        >
                          {member.status}
                        </Badge>
                        <a href={`sms:${member.phone}`} className="flex-shrink-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            data-testid={`button-mobile-sms-${member.id}`}
                          >
                            <MessageSquare className="h-3 w-3 text-primary" />
                          </Button>
                        </a>
                        {isAdmin && (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 flex-shrink-0"
                              onClick={() => handleEditMember(member)}
                              data-testid={`button-mobile-edit-${member.id}`}
                            >
                              <Pencil className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 flex-shrink-0"
                              onClick={() => handleDeleteMember(member)}
                              data-testid={`button-mobile-delete-${member.id}`}
                            >
                              <Trash2 className="h-3 w-3 text-destructive" />
                            </Button>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Desktop Table View */}
                <div className="hidden lg:block overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead className="w-12">
                          <Checkbox
                            checked={allSelected}
                            onCheckedChange={handleSelectAll}
                            data-testid="checkbox-select-all"
                          />
                        </TableHead>
                        <TableHead className="w-14 text-center">No.</TableHead>
                        <TableHead className="min-w-[80px]">이름</TableHead>
                        <TableHead className="min-w-[100px]">직책</TableHead>
                        <TableHead className="w-20 text-center">포인트</TableHead>
                        <TableHead className="w-24 text-center">출생년도</TableHead>
                        <TableHead className="min-w-[130px]">연락처</TableHead>
                        <TableHead className="min-w-[130px]">납부 방식</TableHead>
                        <TableHead className="min-w-[110px]">미납금</TableHead>
                        <TableHead className="min-w-[110px]">상태</TableHead>
                        <TableHead className="w-24 text-center">관리</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sortedMembers.map((member, index) => (
                        <TableRow key={member.id} data-testid={`row-member-${member.id}`} className="hover:bg-muted/30">
                          <TableCell>
                            <Checkbox
                              checked={selectedIds.has(member.id)}
                              onCheckedChange={(checked) =>
                                handleSelectOne(member.id, checked as boolean)
                              }
                              data-testid={`checkbox-member-${member.id}`}
                            />
                          </TableCell>
                          <TableCell className="text-center font-medium">
                            {index + 1}
                          </TableCell>
                          <TableCell>
                            <button
                              onClick={() => handleViewMember(member)}
                              className="font-medium hover:text-primary transition-colors cursor-pointer text-left"
                            >
                              {member.name}
                            </button>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getRoleBadgeVariant(member.role)}>
                              {member.role}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">{member.points}</TableCell>
                          <TableCell className="text-center">{member.birthYear}</TableCell>
                          <TableCell>{member.phone}</TableCell>
                          <TableCell>
                            <Select
                              value={member.paymentMethod}
                              onValueChange={(value) =>
                                handleInlineChange(member.id, "paymentMethod", value)
                              }
                            >
                              <SelectTrigger
                                className="h-9"
                                data-testid={`select-payment-${member.id}`}
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {PAYMENT_METHOD_OPTIONS.map((method) => (
                                  <SelectItem key={method} value={method}>
                                    {method}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="text-primary font-semibold">
                            {formatCurrency(member.unpaidAmount)}
                          </TableCell>
                          <TableCell>
                            <Select
                              value={member.status}
                              onValueChange={(value) =>
                                handleInlineChange(member.id, "status", value)
                              }
                            >
                              <SelectTrigger
                                className="h-9"
                                data-testid={`select-status-${member.id}`}
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {STATUS_OPTIONS.map((status) => (
                                  <SelectItem key={status} value={status}>
                                    {status}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-center gap-1">
                              <a href={`sms:${member.phone}`}>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  data-testid={`button-sms-${member.id}`}
                                >
                                  <MessageSquare className="h-4 w-4 text-primary" />
                                </Button>
                              </a>
                              {isAdmin && (
                                <>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleEditMember(member)}
                                    data-testid={`button-edit-${member.id}`}
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleDeleteMember(member)}
                                    data-testid={`button-delete-${member.id}`}
                                  >
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <MemberFormDialog
          member={editingMember}
          open={dialogOpen}
          onOpenChange={handleDialogClose}
        />

        {/* 회원 상세 정보 다이얼로그 */}
        <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>회원 정보</DialogTitle>
            </DialogHeader>
            {viewingMember && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">이름</p>
                    <p className="text-base font-semibold">{viewingMember.name}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">직책</p>
                    <Badge variant={getRoleBadgeVariant(viewingMember.role)}>
                      {viewingMember.role}
                    </Badge>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">연락처</p>
                    <p className="text-base">{viewingMember.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">출생년도</p>
                    <p className="text-base">{viewingMember.birthYear}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">포인트</p>
                    <p className="text-base font-semibold text-primary">{viewingMember.points}p</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">납부 방식</p>
                    <p className="text-base">{viewingMember.paymentMethod}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">미납금</p>
                    <p className="text-base font-semibold text-primary">
                      {formatCurrency(viewingMember.unpaidAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">상태</p>
                    <Badge 
                      variant={viewingMember.status.includes("완납") ? "secondary" : "outline"}
                    >
                      {viewingMember.status}
                    </Badge>
                  </div>
                </div>
                {viewingMember.meetingGroup && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">모임 그룹</p>
                    <p className="text-base">{viewingMember.meetingGroup}</p>
                  </div>
                )}
                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={() => setViewDialogOpen(false)}
                  >
                    닫기
                  </Button>
                  {isAdmin && (
                    <Button
                      onClick={() => {
                        setViewDialogOpen(false);
                        handleEditMember(viewingMember);
                      }}
                    >
                      <Pencil className="h-4 w-4 mr-2" />
                      수정
                    </Button>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
