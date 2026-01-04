import { useState, useMemo } from "react";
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
} from "lucide-react";
import { Link } from "wouter";
import type { Member, InsertMember } from "@shared/schema";

const ROLE_OPTIONS = ["회장", "부회장", "총무(남)1", "총무(여)1", "회원"];
const PAYMENT_METHOD_OPTIONS = ["자동이체", "현금", "카드"];
const STATUS_OPTIONS = ["납입중", "납입완료", "미납"];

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

  const form = useForm<MemberFormValues>({
    resolver: zodResolver(memberSchema),
    defaultValues: member
      ? {
          name: member.name,
          role: member.role,
          phone: member.phone,
          birthYear: member.birthYear,
          points: member.points,
          paymentMethod: member.paymentMethod,
          unpaidAmount: member.unpaidAmount,
          status: member.status,
        }
      : {
          name: "",
          role: "회원",
          phone: "",
          birthYear: "",
          points: 0,
          paymentMethod: "자동이체",
          unpaidAmount: 0,
          status: "납입중",
        },
  });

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

type SortMode = "name" | "age" | "default";

export default function Members() {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sortMode, setSortMode] = useState<SortMode>("name");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | undefined>();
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/members"] });
    },
    onError: () => {
      toast({ title: "수정에 실패했습니다", variant: "destructive" });
    },
  });

  const sortedMembers = useMemo(() => {
    const sorted = [...members];
    if (sortMode === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name, "ko"));
    } else if (sortMode === "age") {
      sorted.sort((a, b) => parseInt(a.birthYear) - parseInt(b.birthYear));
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
    if (role === "회장") return "default";
    if (role.includes("총무")) return "secondary";
    return "outline";
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("ko-KR").format(amount) + "원";
  };

  const allSelected = sortedMembers.length > 0 && selectedIds.size === sortedMembers.length;

  return (
    <div className="min-h-full bg-background">
      <div className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold tracking-tight text-center sm:text-left" data-testid="text-page-title">
            범서클럽 회원 명부
          </h1>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 sm:gap-3">
            <Button variant="outline" size="sm" className="text-xs sm:text-sm" data-testid="button-save-lock">
              <Save className="h-4 w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">저장 & 잠금</span>
              <span className="sm:hidden">저장</span>
            </Button>
            <Button variant="outline" size="sm" className="text-xs sm:text-sm" data-testid="button-print">
              <Printer className="h-4 w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">명부 출력</span>
              <span className="sm:hidden">출력</span>
            </Button>
            <Button size="sm" className="text-xs sm:text-sm" onClick={() => setDialogOpen(true)} data-testid="button-add-member">
              <Plus className="h-4 w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">회원 추가</span>
              <span className="sm:hidden">추가</span>
            </Button>
          </div>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="flex flex-wrap items-center justify-end gap-3 p-5 border-b">
              <Button
                variant={sortMode === "name" ? "default" : "outline"}
                size="sm"
                onClick={() => setSortMode("name")}
                data-testid="button-sort-name"
              >
                <ArrowUpDown className="h-4 w-4 mr-2" />
                가나다순
              </Button>
              <Button
                variant={sortMode === "age" ? "default" : "outline"}
                size="sm"
                onClick={() => setSortMode("age")}
                data-testid="button-sort-age"
              >
                <Users className="h-4 w-4 mr-2" />
                나이순
              </Button>
              <Button
                variant={sortMode === "default" ? "default" : "outline"}
                size="sm"
                onClick={() => setSortMode("default")}
                data-testid="button-sort-default"
              >
                <Home className="h-4 w-4 mr-2" />
                집명부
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
                {/* Mobile Card View */}
                <div className="lg:hidden divide-y">
                  {sortedMembers.map((member, index) => (
                    <div
                      key={member.id}
                      className="p-4 space-y-3"
                      data-testid={`card-member-${member.id}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Checkbox
                            checked={selectedIds.has(member.id)}
                            onCheckedChange={(checked) =>
                              handleSelectOne(member.id, checked as boolean)
                            }
                          />
                          <span className="text-sm text-muted-foreground w-6">{index + 1}</span>
                          <span className="font-semibold text-lg">{member.name}</span>
                          <Badge variant={getRoleBadgeVariant(member.role)} className="ml-1">
                            {member.role}
                          </Badge>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-sm pl-12">
                        <div>
                          <span className="text-muted-foreground">연락처</span>
                          <p className="font-medium">{member.phone}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">출생년도</span>
                          <p className="font-medium">{member.birthYear}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">납부 방식</span>
                          <Select
                            value={member.paymentMethod}
                            onValueChange={(value) =>
                              handleInlineChange(member.id, "paymentMethod", value)
                            }
                          >
                            <SelectTrigger className="h-8 mt-1 text-sm">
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
                        </div>
                        <div>
                          <span className="text-muted-foreground">상태</span>
                          <Select
                            value={member.status}
                            onValueChange={(value) =>
                              handleInlineChange(member.id, "status", value)
                            }
                          >
                            <SelectTrigger className="h-8 mt-1 text-sm">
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
                        </div>
                      </div>
                      <div className="flex items-center justify-between pl-12">
                        <span className="text-muted-foreground text-sm">미납금</span>
                        <span className="text-primary font-semibold text-lg">
                          {formatCurrency(member.unpaidAmount)}
                        </span>
                      </div>
                    </div>
                  ))}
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
                          <TableCell className="font-medium">{member.name}</TableCell>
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
      </div>
    </div>
  );
}
