import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
  Settings as SettingsIcon,
  Building,
  Clock,
  Plus,
  Pencil,
  Trash2,
  CircleDot,
  ArrowLeft,
  Shield,
  Users,
  Wallet,
  Trophy,
  Users2,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAdminMode } from "@/contexts/admin-mode";
import type { ClubSettings, Court, InsertCourt, InsertClubSettings } from "@shared/schema";

const courtSchema = z.object({
  name: z.string().min(1, "코트 이름을 입력해주세요"),
  type: z.enum(["indoor", "outdoor", "clay", "hard"]),
  status: z.enum(["available", "maintenance"]).default("available"),
  hourlyRate: z.coerce.number().min(1, "시간당 요금을 입력해주세요"),
});

type CourtFormValues = z.infer<typeof courtSchema>;

const settingsSchema = z.object({
  clubName: z.string().min(1, "클럽 이름을 입력해주세요"),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  openingTime: z.string().min(1, "오픈 시간을 입력해주세요"),
  closingTime: z.string().min(1, "마감 시간을 입력해주세요"),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

function CourtFormDialog({
  court,
  open,
  onOpenChange,
}: {
  court?: Court;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const isEditing = !!court;

  const getDefaultValues = () => {
    if (court) {
      return {
        name: court.name,
        type: court.type as "indoor" | "outdoor" | "clay" | "hard",
        status: court.status as "available" | "maintenance",
        hourlyRate: court.hourlyRate,
      };
    }
    return {
      name: "",
      type: "hard" as const,
      status: "available" as const,
      hourlyRate: 30000,
    };
  };

  const form = useForm<CourtFormValues>({
    resolver: zodResolver(courtSchema),
    defaultValues: getDefaultValues(),
  });

  useEffect(() => {
    if (open) {
      form.reset(getDefaultValues());
    }
  }, [open, court]);

  const createCourt = useMutation({
    mutationFn: async (data: InsertCourt) => {
      return apiRequest("POST", "/api/courts", data);
    },
    onSuccess: () => {
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ["/api/courts"] });
      toast({ title: "코트가 추가되었습니다" });
    },
    onError: () => {
      toast({ title: "코트 추가에 실패했습니다", variant: "destructive" });
    },
  });

  const updateCourt = useMutation({
    mutationFn: async (data: InsertCourt) => {
      return apiRequest("PATCH", `/api/courts/${court?.id}`, data);
    },
    onSuccess: () => {
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ["/api/courts"] });
      toast({ title: "코트 정보가 수정되었습니다" });
    },
    onError: () => {
      toast({ title: "코트 수정에 실패했습니다", variant: "destructive" });
    },
  });

  const onSubmit = (data: CourtFormValues) => {
    if (isEditing) {
      updateCourt.mutate(data as InsertCourt);
    } else {
      createCourt.mutate(data as InsertCourt);
    }
  };

  const isPending = createCourt.isPending || updateCourt.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "코트 수정" : "새 코트 추가"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>코트 이름</FormLabel>
                  <FormControl>
                    <Input placeholder="Court A" {...field} data-testid="input-court-name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>코트 유형</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-court-type">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="hard">하드</SelectItem>
                        <SelectItem value="clay">클레이</SelectItem>
                        <SelectItem value="indoor">실내</SelectItem>
                        <SelectItem value="outdoor">야외</SelectItem>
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
                        <SelectTrigger data-testid="select-court-status">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="available">이용가능</SelectItem>
                        <SelectItem value="maintenance">점검중</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="hourlyRate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>시간당 요금 (원)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="30000" {...field} data-testid="input-hourly-rate" />
                  </FormControl>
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
              <Button type="submit" disabled={isPending} data-testid="button-submit-court">
                {isPending ? "저장 중..." : isEditing ? "수정" : "추가"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function CourtCard({
  court,
  onEdit,
  onDelete,
}: {
  court: Court;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const typeLabel = {
    hard: "하드",
    clay: "클레이",
    indoor: "실내",
    outdoor: "야외",
  };

  return (
    <Card className="overflow-visible">
      <CardHeader className="flex flex-row items-start justify-between gap-2 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-md bg-primary/10">
            <CircleDot className="h-4 w-4 text-primary" />
          </div>
          <div>
            <CardTitle className="text-base">{court.name}</CardTitle>
            <p className="text-xs text-muted-foreground">
              {typeLabel[court.type as keyof typeof typeLabel]}
            </p>
          </div>
        </div>
        <Badge variant={court.status === "available" ? "default" : "secondary"}>
          {court.status === "available" ? "이용가능" : "점검중"}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">시간당</span>
          <span className="font-medium">₩{court.hourlyRate.toLocaleString()}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={onEdit}
            data-testid={`button-edit-court-${court.id}`}
          >
            <Pencil className="h-3 w-3 mr-1" />
            수정
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={onDelete}
            data-testid={`button-delete-court-${court.id}`}
          >
            <Trash2 className="h-3 w-3 mr-1" />
            삭제
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Settings() {
  const [courtDialogOpen, setCourtDialogOpen] = useState(false);
  const [editingCourt, setEditingCourt] = useState<Court | undefined>();
  const { toast } = useToast();
  const { isAdminMode, enterAdminMode } = useAdminMode();
  const [, setLocation] = useLocation();

  const { data: courts = [], isLoading: courtsLoading } = useQuery<Court[]>({
    queryKey: ["/api/courts"],
  });

  const { data: settings, isLoading: settingsLoading } = useQuery<ClubSettings>({
    queryKey: ["/api/settings"],
  });

  const settingsForm = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      clubName: settings?.clubName || "Tennis Club",
      address: settings?.address || "",
      phone: settings?.phone || "",
      email: settings?.email || "",
      openingTime: settings?.openingTime || "06:00",
      closingTime: settings?.closingTime || "22:00",
    },
  });

  const updateSettings = useMutation({
    mutationFn: async (data: InsertClubSettings) => {
      return apiRequest("POST", "/api/settings", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({ title: "설정이 저장되었습니다" });
    },
    onError: () => {
      toast({ title: "설정 저장에 실패했습니다", variant: "destructive" });
    },
  });

  const deleteCourt = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/courts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courts"] });
      toast({ title: "코트가 삭제되었습니다" });
    },
    onError: () => {
      toast({ title: "코트 삭제에 실패했습니다", variant: "destructive" });
    },
  });

  const handleEditCourt = (court: Court) => {
    setEditingCourt(court);
    setCourtDialogOpen(true);
  };

  const handleDeleteCourt = (court: Court) => {
    if (window.confirm(`${court.name} 코트를 삭제하시겠습니까?`)) {
      deleteCourt.mutate(court.id);
    }
  };

  const handleCourtDialogClose = (open: boolean) => {
    setCourtDialogOpen(open);
    if (!open) {
      setEditingCourt(undefined);
    }
  };

  const onSettingsSubmit = (data: SettingsFormValues) => {
    updateSettings.mutate(data as InsertClubSettings);
  };

  const isLoading = courtsLoading || settingsLoading;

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

        {!isAdminMode && (
          <Card className="mb-6 border-primary/20 bg-primary/5">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-xl">
                  <Shield className="h-8 w-8 text-primary" />
                </div>
                <div className="flex-1">
                  <h2 className="text-lg font-semibold mb-1">관리자 모드 시작</h2>
                  <p className="text-sm text-muted-foreground">
                    관리자 모드에서 회원 정보, 회비, 월례회, 단체전 등을 수정할 수 있습니다.
                    수정 후 저장 버튼을 눌러 일괄 저장하세요.
                  </p>
                </div>
                <Button
                  onClick={() => {
                    enterAdminMode();
                    toast({ title: "관리자 모드 시작", description: "수정 후 저장 버튼을 눌러 저장하세요." });
                  }}
                  className="w-full sm:w-auto"
                  data-testid="button-enter-admin"
                >
                  <Shield className="h-4 w-4 mr-2" />
                  관리자 모드 시작
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {isAdminMode && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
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
        )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              클럽 정보
            </CardTitle>
            <CardDescription>클럽의 기본 정보를 설정합니다</CardDescription>
          </CardHeader>
          <CardContent>
            {settingsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : (
              <Form {...settingsForm}>
                <form
                  onSubmit={settingsForm.handleSubmit(onSettingsSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={settingsForm.control}
                    name="clubName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>클럽 이름</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-club-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={settingsForm.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>주소</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-club-address" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={settingsForm.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>전화번호</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-club-phone" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={settingsForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>이메일</FormLabel>
                          <FormControl>
                            <Input type="email" {...field} data-testid="input-club-email" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={updateSettings.isPending}
                    data-testid="button-save-settings"
                  >
                    {updateSettings.isPending ? "저장 중..." : "저장"}
                  </Button>
                </form>
              </Form>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              운영 시간
            </CardTitle>
            <CardDescription>클럽 운영 시간을 설정합니다</CardDescription>
          </CardHeader>
          <CardContent>
            {settingsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <Form {...settingsForm}>
                <form
                  onSubmit={settingsForm.handleSubmit(onSettingsSubmit)}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={settingsForm.control}
                      name="openingTime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>오픈 시간</FormLabel>
                          <FormControl>
                            <Input type="time" {...field} data-testid="input-opening-time" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={settingsForm.control}
                      name="closingTime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>마감 시간</FormLabel>
                          <FormControl>
                            <Input type="time" {...field} data-testid="input-closing-time" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={updateSettings.isPending}
                    data-testid="button-save-hours"
                  >
                    {updateSettings.isPending ? "저장 중..." : "저장"}
                  </Button>
                </form>
              </Form>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <SettingsIcon className="h-5 w-5" />
              코트 관리
            </CardTitle>
            <CardDescription>코트를 추가하고 관리합니다</CardDescription>
          </div>
          <Button onClick={() => setCourtDialogOpen(true)} data-testid="button-add-court">
            <Plus className="h-4 w-4 mr-2" />
            코트 추가
          </Button>
        </CardHeader>
        <CardContent>
          {courtsLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardHeader className="pb-3">
                    <Skeleton className="h-5 w-24" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-8 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : courts.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <CircleDot className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>등록된 코트가 없습니다</p>
              <p className="text-sm">새 코트를 추가해보세요</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {courts.map((court) => (
                <CourtCard
                  key={court.id}
                  court={court}
                  onEdit={() => handleEditCourt(court)}
                  onDelete={() => handleDeleteCourt(court)}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

        <CourtFormDialog
          court={editingCourt}
          open={courtDialogOpen}
          onOpenChange={handleCourtDialogClose}
        />
      </div>
    </div>
  );
}
