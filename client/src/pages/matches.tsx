import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Plus, ArrowLeft, Printer, Trophy, Crown } from "lucide-react";
import { Link } from "wouter";
import { useAdmin } from "@/contexts/admin-context";
import type {
  Tournament,
  TournamentEntry,
  Member,
  InsertTournament,
} from "@shared/schema";
import { DIVISIONS } from "@shared/schema";

const tournamentSchema = z.object({
  name: z.string().min(1, "대회명을 입력해주세요"),
  year: z.string().min(4, "연도를 입력해주세요"),
  description: z.string().optional(),
});

type TournamentFormValues = z.infer<typeof tournamentSchema>;

function TournamentFormDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const currentYear = new Date().getFullYear().toString();

  const form = useForm<TournamentFormValues>({
    resolver: zodResolver(tournamentSchema),
    defaultValues: { name: "", year: currentYear, description: "" },
  });

  useEffect(() => {
    if (open) {
      form.reset({ name: "", year: currentYear, description: "" });
    }
  }, [open]);

  const createTournament = useMutation({
    mutationFn: async (data: InsertTournament) => {
      return apiRequest("POST", "/api/tournaments", data);
    },
    onSuccess: () => {
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments"] });
      toast({ title: "대회가 추가되었습니다" });
    },
    onError: () => {
      toast({ title: "대회 추가에 실패했습니다", variant: "destructive" });
    },
  });

  const onSubmit = (data: TournamentFormValues) => {
    createTournament.mutate({
      name: data.name,
      year: data.year,
      description: data.description || null,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>새 대회 추가</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>대회명</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="예: 울산광역시 협회장배"
                      {...field}
                      data-testid="input-tournament-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="year"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>연도</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="2026"
                      {...field}
                      data-testid="input-tournament-year"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>비고 (선택)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="비고 입력"
                      {...field}
                      data-testid="input-tournament-description"
                    />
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
              <Button
                type="submit"
                disabled={createTournament.isPending}
                data-testid="button-submit-tournament"
              >
                {createTournament.isPending ? "저장 중..." : "저장"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function PrintPreview({
  open,
  onOpenChange,
  tournament,
  entries,
  members,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tournament: Tournament | null;
  entries: TournamentEntry[];
  members: Member[];
}) {
  const printRef = useRef<HTMLDivElement>(null);

  const getMemberName = (memberId: string) => {
    return members.find((m) => m.id === memberId)?.name || "알수없음";
  };

  const entriesByDivision = DIVISIONS.filter((d) => d !== "미지정").reduce(
    (acc, division) => {
      const divisionEntries = entries.filter((e) => e.division === division);
      if (divisionEntries.length > 0) {
        acc[division] = divisionEntries.sort((a, b) => b.isLeader - a.isLeader);
      }
      return acc;
    },
    {} as Record<string, TournamentEntry[]>
  );

  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${tournament?.year} ${tournament?.name} 출전명단</title>
          <style>
            @import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable.min.css');
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: 'Pretendard Variable', -apple-system, BlinkMacSystemFont, sans-serif;
              padding: 15mm;
              font-size: 10pt;
            }
            h1 { 
              text-align: center; 
              font-size: 16pt; 
              margin-bottom: 6mm;
              font-weight: 700;
            }
            .columns-container {
              display: flex;
              flex-wrap: wrap;
              gap: 4mm;
              justify-content: flex-start;
            }
            .division-column {
              flex: 0 0 auto;
              min-width: 70px;
              border: 1px solid #ccc;
              border-radius: 4px;
            }
            .division-header {
              background: #f5f5f5;
              padding: 3mm 4mm;
              font-weight: 600;
              font-size: 10pt;
              text-align: center;
              border-bottom: 1px solid #ccc;
            }
            .division-count {
              font-weight: 400;
              font-size: 9pt;
              color: #666;
            }
            .player-list {
              padding: 2mm;
            }
            .player {
              padding: 1.5mm 2mm;
              font-size: 10pt;
            }
            .leader {
              font-weight: 600;
            }
            .leader-badge {
              font-size: 8pt;
              color: #666;
              margin-left: 1mm;
            }
            @media print {
              body { padding: 8mm; }
              .division-column { break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  const divisionEntries = Object.entries(entriesByDivision);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between gap-2">
            <span>출전명단 미리보기</span>
            <Button onClick={handlePrint} data-testid="button-print">
              <Printer className="h-4 w-4 mr-2" />
              인쇄
            </Button>
          </DialogTitle>
        </DialogHeader>

        <div ref={printRef} className="p-4">
          <h1 className="text-xl font-bold text-center mb-6">
            {tournament?.year} {tournament?.name} 출전명단
          </h1>

          {divisionEntries.length === 0 ? (
            <p className="text-center text-muted-foreground">
              출전 선수가 없습니다
            </p>
          ) : (
            <div className="columns-container flex flex-wrap gap-3">
              {divisionEntries.map(([division, divEntries]) => (
                <div
                  key={division}
                  className="division-column border rounded-md min-w-[100px] flex-shrink-0"
                >
                  <div className="division-header bg-muted px-3 py-2 text-center font-semibold text-sm border-b">
                    {division}
                    <span className="division-count text-xs text-muted-foreground ml-1">
                      ({divEntries.length})
                    </span>
                  </div>
                  <div className="player-list p-2">
                    {divEntries.map((entry) => (
                      <div
                        key={entry.id}
                        className={`player py-1 px-2 text-sm ${entry.isLeader ? "leader font-semibold" : ""}`}
                      >
                        {getMemberName(entry.memberId)}
                        {entry.isLeader === 1 && (
                          <span className="leader-badge text-xs text-muted-foreground ml-1">
                            *
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Matches() {
  const { isAdmin } = useAdmin();
  const [selectedTournamentId, setSelectedTournamentId] = useState<
    string | null
  >(null);
  const [tournamentDialogOpen, setTournamentDialogOpen] = useState(false);
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);
  const [divisionFilters, setDivisionFilters] = useState<string[]>([]);
  const { toast } = useToast();

  const { data: tournaments = [], isLoading: tournamentsLoading } = useQuery<
    Tournament[]
  >({
    queryKey: ["/api/tournaments"],
  });

  const { data: members = [] } = useQuery<Member[]>({
    queryKey: ["/api/members"],
  });

  const { data: entries = [], isLoading: entriesLoading } = useQuery<
    TournamentEntry[]
  >({
    queryKey: ["/api/tournaments", selectedTournamentId, "entries"],
    enabled: !!selectedTournamentId,
    queryFn: async () => {
      if (!selectedTournamentId) return [];
      const res = await fetch(
        `/api/tournaments/${selectedTournamentId}/entries`
      );
      if (!res.ok) throw new Error("Failed to fetch entries");
      return res.json();
    },
  });

  const updateEntry = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: { tournamentId: string; memberId: string; division: string; isLeader: number };
    }) => {
      return apiRequest("PATCH", `/api/tournament-entries/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/tournaments", selectedTournamentId, "entries"],
      });
    },
    onError: () => {
      toast({ title: "업데이트에 실패했습니다", variant: "destructive" });
    },
  });

  const createEntry = useMutation({
    mutationFn: async (data: {
      memberId: string;
      division: string;
      isLeader: number;
    }) => {
      return apiRequest(
        "POST",
        `/api/tournaments/${selectedTournamentId}/entries`,
        data
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/tournaments", selectedTournamentId, "entries"],
      });
    },
  });

  useEffect(() => {
    if (tournaments.length > 0 && !selectedTournamentId) {
      setSelectedTournamentId(tournaments[0].id);
    }
  }, [tournaments]);

  useEffect(() => {
    if (selectedTournamentId && members.length > 0 && entries.length === 0) {
      members.forEach((member) => {
        createEntry.mutate({
          memberId: member.id,
          division: "미지정",
          isLeader: 0,
        });
      });
    }
  }, [selectedTournamentId, members.length, entries.length]);

  const selectedTournament =
    tournaments.find((t) => t.id === selectedTournamentId) || null;

  const getMemberEntry = (memberId: string) => {
    return entries.find((e) => e.memberId === memberId);
  };

  const handleDivisionChange = (memberId: string, division: string) => {
    const entry = getMemberEntry(memberId);
    if (entry) {
      updateEntry.mutate({
        id: entry.id,
        data: {
          tournamentId: entry.tournamentId,
          memberId: entry.memberId,
          division,
          isLeader: entry.isLeader,
        },
      });
    }
  };

  const handleLeaderToggle = (memberId: string) => {
    const entry = getMemberEntry(memberId);
    if (entry) {
      updateEntry.mutate({
        id: entry.id,
        data: {
          tournamentId: entry.tournamentId,
          memberId: entry.memberId,
          division: entry.division,
          isLeader: entry.isLeader === 1 ? 0 : 1,
        },
      });
    }
  };

  const toggleDivisionFilter = (division: string) => {
    setDivisionFilters((prev) =>
      prev.includes(division)
        ? prev.filter((d) => d !== division)
        : [...prev, division]
    );
  };

  const filteredMembers =
    divisionFilters.length === 0
      ? members
      : members.filter((m) => {
          const entry = getMemberEntry(m.id);
          return entry && divisionFilters.includes(entry.division);
        });

  const sortedMembers = [...filteredMembers].sort((a, b) =>
    a.name.localeCompare(b.name, "ko")
  );

  return (
    <div className="pb-20 min-h-full bg-background">
      <div className="p-6 space-y-6 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                범서클럽 단체전 관리
              </h1>
              <p className="text-sm text-muted-foreground">
                단체전 조를 편성하고 관리합니다
              </p>
            </div>
          </div>
          <Button
            onClick={() => setPrintPreviewOpen(true)}
            disabled={!selectedTournamentId}
            data-testid="button-print-roster"
          >
            <Printer className="h-4 w-4 mr-2" />
            출전 명단 인쇄
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">대회 선택</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-3">
              {tournamentsLoading ? (
                <Skeleton className="h-10 flex-1" />
              ) : (
                <Select
                  value={selectedTournamentId || ""}
                  onValueChange={setSelectedTournamentId}
                >
                  <SelectTrigger
                    className="flex-1"
                    data-testid="select-tournament"
                  >
                    <SelectValue placeholder="대회를 선택하세요" />
                  </SelectTrigger>
                  <SelectContent>
                    {tournaments.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.year} {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              {isAdmin && (
                <Button
                  variant="outline"
                  onClick={() => setTournamentDialogOpen(true)}
                  data-testid="button-add-tournament"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  대회 추가
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">부서별 필터</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {DIVISIONS.filter((d) => d !== "미지정").map((division) => (
                <label
                  key={division}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Checkbox
                    checked={divisionFilters.includes(division)}
                    onCheckedChange={() => toggleDivisionFilter(division)}
                    data-testid={`checkbox-division-${division}`}
                  />
                  <span className="text-sm">{division}</span>
                </label>
              ))}
            </div>
          </CardContent>
        </Card>

        {selectedTournamentId && (
          <Card>
            <CardContent className="p-0">
              {entriesLoading ? (
                <div className="p-4 space-y-2">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left p-3 font-medium">선수</th>
                        <th className="text-left p-3 font-medium">대회 부서</th>
                        <th className="text-center p-3 font-medium">리더</th>
                        <th className="text-left p-3 font-medium hidden sm:table-cell">
                          선수
                        </th>
                        <th className="text-left p-3 font-medium hidden sm:table-cell">
                          대회 부서
                        </th>
                        <th className="text-center p-3 font-medium hidden sm:table-cell">
                          리더
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from(
                        { length: Math.ceil(sortedMembers.length / 2) },
                        (_, i) => i
                      ).map((rowIndex) => {
                        const leftMember = sortedMembers[rowIndex * 2];
                        const rightMember = sortedMembers[rowIndex * 2 + 1];
                        const leftEntry = leftMember
                          ? getMemberEntry(leftMember.id)
                          : null;
                        const rightEntry = rightMember
                          ? getMemberEntry(rightMember.id)
                          : null;

                        return (
                          <tr key={rowIndex} className="border-b">
                            <td className="p-3 font-medium">
                              {leftMember?.name}
                            </td>
                            <td className="p-3">
                              <Select
                                value={leftEntry?.division || "미지정"}
                                onValueChange={(value) =>
                                  leftMember &&
                                  handleDivisionChange(leftMember.id, value)
                                }
                                disabled={!isAdmin}
                              >
                                <SelectTrigger
                                  className="w-28"
                                  data-testid={`select-division-${leftMember?.id}`}
                                >
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {DIVISIONS.map((d) => (
                                    <SelectItem key={d} value={d}>
                                      {d}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="p-3 text-center">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() =>
                                  leftMember &&
                                  handleLeaderToggle(leftMember.id)
                                }
                                disabled={!isAdmin}
                                className={
                                  leftEntry?.isLeader === 1
                                    ? "text-yellow-500"
                                    : "text-muted-foreground"
                                }
                                data-testid={`button-leader-${leftMember?.id}`}
                              >
                                <Crown className="h-4 w-4" />
                              </Button>
                            </td>

                            <td className="p-3 font-medium hidden sm:table-cell">
                              {rightMember?.name}
                            </td>
                            <td className="p-3 hidden sm:table-cell">
                              {rightMember && (
                                <Select
                                  value={rightEntry?.division || "미지정"}
                                  onValueChange={(value) =>
                                    handleDivisionChange(rightMember.id, value)
                                  }
                                  disabled={!isAdmin}
                                >
                                  <SelectTrigger
                                    className="w-28"
                                    data-testid={`select-division-${rightMember.id}`}
                                  >
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {DIVISIONS.map((d) => (
                                      <SelectItem key={d} value={d}>
                                        {d}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              )}
                            </td>
                            <td className="p-3 text-center hidden sm:table-cell">
                              {rightMember && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() =>
                                    handleLeaderToggle(rightMember.id)
                                  }
                                  disabled={!isAdmin}
                                  className={
                                    rightEntry?.isLeader === 1
                                      ? "text-yellow-500"
                                      : "text-muted-foreground"
                                  }
                                  data-testid={`button-leader-${rightMember.id}`}
                                >
                                  <Crown className="h-4 w-4" />
                                </Button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <TournamentFormDialog
          open={tournamentDialogOpen}
          onOpenChange={setTournamentDialogOpen}
        />

        <PrintPreview
          open={printPreviewOpen}
          onOpenChange={setPrintPreviewOpen}
          tournament={selectedTournament}
          entries={entries}
          members={members}
        />
      </div>
    </div>
  );
}
