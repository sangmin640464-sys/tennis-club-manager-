import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
  Search,
  Users,
  Pencil,
  Trash2,
  Mail,
  Phone,
  ArrowLeft,
} from "lucide-react";
import { Link } from "wouter";
import type { Member, InsertMember } from "@shared/schema";

const memberSchema = z.object({
  name: z.string().min(1, "이름을 입력해주세요"),
  email: z.string().email("올바른 이메일을 입력해주세요"),
  phone: z.string().min(1, "전화번호를 입력해주세요"),
  membershipType: z.enum(["standard", "premium", "vip"]),
  status: z.enum(["active", "inactive", "expired"]).default("active"),
  joinDate: z.string().min(1, "가입일을 입력해주세요"),
  expiryDate: z.string().min(1, "만료일을 입력해주세요"),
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

  const getDefaultValues = () => {
    if (member) {
      return {
        name: member.name,
        email: member.email,
        phone: member.phone,
        membershipType: member.membershipType as "standard" | "premium" | "vip",
        status: member.status as "active" | "inactive" | "expired",
        joinDate: member.joinDate,
        expiryDate: member.expiryDate,
      };
    }
    return {
      name: "",
      email: "",
      phone: "",
      membershipType: "standard" as const,
      status: "active" as const,
      joinDate: new Date().toISOString().split("T")[0],
      expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
    };
  };

  const form = useForm<MemberFormValues>({
    resolver: zodResolver(memberSchema),
    defaultValues: getDefaultValues(),
  });

  useEffect(() => {
    if (open) {
      const defaults = getDefaultValues();
      form.reset(defaults);
    }
  }, [open, member]);

  const createMember = useMutation({
    mutationFn: async (data: InsertMember) => {
      return apiRequest("POST", "/api/members", data);
    },
    onSuccess: () => {
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ["/api/members"] });
      toast({ title: "회원이 추가되었습니다" });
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

  const onSubmit = (data: MemberFormValues) => {
    if (isEditing) {
      updateMember.mutate(data as InsertMember);
    } else {
      createMember.mutate(data as InsertMember);
    }
  };

  const isPending = createMember.isPending || updateMember.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "회원 정보 수정" : "새 회원 추가"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>이메일</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="email@example.com"
                        {...field}
                        data-testid="input-member-email"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>전화번호</FormLabel>
                    <FormControl>
                      <Input placeholder="010-1234-5678" {...field} data-testid="input-member-phone" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="membershipType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>회원권 유형</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-membership-type">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="standard">일반</SelectItem>
                        <SelectItem value="premium">프리미엄</SelectItem>
                        <SelectItem value="vip">VIP</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
                        <SelectItem value="active">활성</SelectItem>
                        <SelectItem value="inactive">비활성</SelectItem>
                        <SelectItem value="expired">만료</SelectItem>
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
                name="joinDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>가입일</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} data-testid="input-join-date" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="expiryDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>만료일</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} data-testid="input-expiry-date" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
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

function MemberRow({
  member,
  onEdit,
  onDelete,
}: {
  member: Member;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const statusLabel = {
    active: "활성",
    inactive: "비활성",
    expired: "만료",
  };

  const membershipLabel = {
    standard: "일반",
    premium: "프리미엄",
    vip: "VIP",
  };

  return (
    <TableRow data-testid={`row-member-${member.id}`}>
      <TableCell>
        <div className="font-medium">{member.name}</div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
          <Mail className="h-3 w-3" />
          {member.email}
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-1">
          <Phone className="h-3 w-3 text-muted-foreground" />
          {member.phone}
        </div>
      </TableCell>
      <TableCell>
        <Badge
          variant={member.membershipType === "vip" ? "default" : "secondary"}
        >
          {membershipLabel[member.membershipType as keyof typeof membershipLabel]}
        </Badge>
      </TableCell>
      <TableCell>
        <Badge
          variant={
            member.status === "active"
              ? "default"
              : member.status === "expired"
              ? "destructive"
              : "secondary"
          }
        >
          {statusLabel[member.status as keyof typeof statusLabel]}
        </Badge>
      </TableCell>
      <TableCell className="font-mono text-sm">{member.expiryDate}</TableCell>
      <TableCell>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={onEdit}
            data-testid={`button-edit-member-${member.id}`}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onDelete}
            data-testid={`button-delete-member-${member.id}`}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

export default function Members() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | undefined>();
  const { toast } = useToast();

  const { data: members = [], isLoading } = useQuery<Member[]>({
    queryKey: ["/api/members"],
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
      toast({ title: "회원 삭제에 실패했습니다", variant: "destructive" });
    },
  });

  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.phone.includes(searchQuery);
    const matchesStatus = statusFilter === "all" || member.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleEdit = (member: Member) => {
    setEditingMember(member);
    setDialogOpen(true);
  };

  const handleDelete = (member: Member) => {
    if (window.confirm(`${member.name} 회원을 삭제하시겠습니까?`)) {
      deleteMember.mutate(member.id);
    }
  };

  const handleDialogClose = (open: boolean) => {
    setDialogOpen(open);
    if (!open) {
      setEditingMember(undefined);
    }
  };

  const activeCount = members.filter((m) => m.status === "active").length;
  const inactiveCount = members.filter((m) => m.status === "inactive").length;
  const expiredCount = members.filter((m) => m.status === "expired").length;

  return (
    <div className="pb-20 min-h-full bg-background">
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold" data-testid="text-page-title">회원 명부</h1>
              <p className="text-sm text-muted-foreground">전체 회원 목록을 확인하고 관리합니다</p>
            </div>
          </div>
          <Button onClick={() => setDialogOpen(true)} data-testid="button-add-member">
            <Plus className="h-4 w-4 mr-2" />
            회원 추가
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              활성 회원
            </CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="stat-active-members">
              {activeCount}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              비활성 회원
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="stat-inactive-members">
              {inactiveCount}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              만료 회원
            </CardTitle>
            <Users className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="stat-expired-members">
              {expiredCount}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <CardTitle className="text-lg font-semibold">회원 목록</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="이름, 이메일, 전화번호 검색..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-64"
                data-testid="input-search-member"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32" data-testid="select-status-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체</SelectItem>
                <SelectItem value="active">활성</SelectItem>
                <SelectItem value="inactive">비활성</SelectItem>
                <SelectItem value="expired">만료</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>검색 결과가 없습니다</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>회원 정보</TableHead>
                    <TableHead>연락처</TableHead>
                    <TableHead>회원권</TableHead>
                    <TableHead>상태</TableHead>
                    <TableHead>만료일</TableHead>
                    <TableHead className="w-24">관리</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMembers.map((member) => (
                    <MemberRow
                      key={member.id}
                      member={member}
                      onEdit={() => handleEdit(member)}
                      onDelete={() => handleDelete(member)}
                    />
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
        </Card>

        <MemberFormDialog
          member={editingMember}
          open={dialogOpen}
          onOpenChange={handleDialogClose}
        />
      </div>
    </div>
  );
}
