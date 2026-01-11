import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, MessageSquare, Users, Plus, Save, MoveRight, Printer, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import { useAdmin } from "@/contexts/admin-context";
import type { MonthlyMeeting, MeetingEntry, Member } from "@shared/schema";
import { MEETING_GROUPS } from "@shared/schema";

const currentYear = new Date().getFullYear();
const currentMonth = (new Date().getMonth() + 1).toString().padStart(2, "0");

export default function MonthlyMeetingPage() {
  const { isAdmin } = useAdmin();
  const [selectedYear, setSelectedYear] = useState(currentYear.toString());
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [activeTab, setActiveTab] = useState("groups");
  const [notesDialogOpen, setNotesDialogOpen] = useState(false);
  const [moveDialogOpen, setMoveDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [noteText, setNoteText] = useState("");
  const [selectedEntry, setSelectedEntry] = useState<MeetingEntry | null>(null);
  const [localEntries, setLocalEntries] = useState<MeetingEntry[]>([]);
  const [hasChanges, setHasChanges] = useState(false);
  const { toast } = useToast();

  const years = Array.from({ length: 5 }, (_, i) => (currentYear - 2 + i).toString());
  const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, "0"));

  const { data: members = [], isLoading: membersLoading, refetch: refetchMembers } = useQuery<Member[]>({
    queryKey: ["/api/members"],
  });

  const { data: meeting, isLoading: meetingLoading, refetch: refetchMeeting } = useQuery<MonthlyMeeting | null>({
    queryKey: ["/api/monthly-meetings/by-date", selectedYear, selectedMonth],
    queryFn: async () => {
      const res = await fetch(`/api/monthly-meetings/by-date?year=${selectedYear}&month=${selectedMonth}`);
      if (!res.ok) throw new Error("Failed to fetch meeting");
      return res.json();
    },
  });

  const { data: entries = [], isLoading: entriesLoading, refetch: refetchEntries } = useQuery<MeetingEntry[]>({
    queryKey: ["/api/monthly-meetings", meeting?.id, "entries"],
    queryFn: async () => {
      if (!meeting?.id) return [];
      const res = await fetch(`/api/monthly-meetings/${meeting.id}/entries`);
      if (!res.ok) throw new Error("Failed to fetch entries");
      return res.json();
    },
    enabled: !!meeting?.id,
  });

  useEffect(() => {
    setLocalEntries(entries);
    setHasChanges(false);
  }, [entries]);

  const createMeetingMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/monthly-meetings", {
        year: selectedYear,
        month: selectedMonth,
      });
    },
    onSuccess: () => {
      refetchMeeting();
      toast({ title: "월례회가 생성되었습니다" });
    },
    onError: () => {
      toast({ title: "월례회 생성에 실패했습니다", variant: "destructive" });
    },
  });

  const createEntryMutation = useMutation({
    mutationFn: async (data: { memberId: string; meetingId: string }) => {
      return apiRequest("POST", `/api/monthly-meetings/${data.meetingId}/entries`, {
        memberId: data.memberId,
      });
    },
    onSuccess: () => {
      refetchEntries();
    },
    onError: () => {
      toast({ title: "참가자 추가에 실패했습니다", variant: "destructive" });
    },
  });

  const updateEntryMutation = useMutation({
    mutationFn: async (entry: MeetingEntry) => {
      return apiRequest("PATCH", `/api/meeting-entries/${entry.id}`, {
        meetingId: entry.meetingId,
        memberId: entry.memberId,
        attended: entry.attended,
        notes: entry.notes,
      });
    },
    onSuccess: () => {
      refetchEntries();
    },
    onError: () => {
      toast({ title: "저장에 실패했습니다", variant: "destructive" });
    },
  });

  const deleteEntryMutation = useMutation({
    mutationFn: async (entryId: string) => {
      return apiRequest("DELETE", `/api/meeting-entries/${entryId}`);
    },
    onSuccess: () => {
      refetchEntries();
    },
    onError: () => {
      toast({ title: "삭제에 실패했습니다", variant: "destructive" });
    },
  });

  const updateMemberGroupMutation = useMutation({
    mutationFn: async ({ memberId, group }: { memberId: string; group: string | null }) => {
      const member = members.find(m => m.id === memberId);
      if (!member) throw new Error("Member not found");
      return apiRequest("PATCH", `/api/members/${memberId}`, {
        ...member,
        meetingGroup: group,
      });
    },
    onSuccess: () => {
      refetchMembers();
      setMoveDialogOpen(false);
      toast({ title: "조가 변경되었습니다" });
    },
    onError: () => {
      toast({ title: "조 변경에 실패했습니다", variant: "destructive" });
    },
  });

  const handleParticipationToggle = async (memberId: string, isParticipating: boolean) => {
    if (!meeting?.id) return;

    const existingEntry = localEntries.find(e => e.memberId === memberId);
    
    if (isParticipating && !existingEntry) {
      await createEntryMutation.mutateAsync({ memberId, meetingId: meeting.id });
    } else if (!isParticipating && existingEntry) {
      await deleteEntryMutation.mutateAsync(existingEntry.id);
    }
  };

  const handleNotesClick = (entry: MeetingEntry) => {
    setSelectedEntry(entry);
    setNoteText(entry.notes || "");
    setNotesDialogOpen(true);
  };

  const handleSaveNotes = async () => {
    if (selectedEntry) {
      const updatedEntry = { ...selectedEntry, notes: noteText || null };
      await updateEntryMutation.mutateAsync(updatedEntry);
      setNotesDialogOpen(false);
    }
  };

  const handleMoveClick = (member: Member) => {
    setSelectedMember(member);
    setMoveDialogOpen(true);
  };

  const handleMoveToGroup = (group: string | null) => {
    if (selectedMember) {
      updateMemberGroupMutation.mutate({ memberId: selectedMember.id, group });
    }
  };

  const autoAssignGroupsMutation = useMutation({
    mutationFn: async () => {
      const unassigned = getUnassignedMembers();
      if (unassigned.length === 0) {
        throw new Error("배정할 회원이 없습니다");
      }

      // 조별 현재 인원 수 추적
      const groupCounts = MEETING_GROUPS.map(group => ({
        group,
        count: getMembersByGroup(group).length
      }));

      // 회원들을 조에 균등하게 분배
      const assignments = unassigned.map((member) => {
        // 현재 가장 적은 인원을 가진 조 찾기
        const sortedGroups = [...groupCounts].sort((a, b) => {
          if (a.count !== b.count) return a.count - b.count;
          // 인원이 같으면 알파벳 순서로
          return a.group.localeCompare(b.group);
        });
        const targetGroup = sortedGroups[0];
        targetGroup.count++;
        return { memberId: member.id, group: targetGroup.group };
      });

      // 모든 배정을 순차적으로 실행
      for (const assignment of assignments) {
        const member = members.find(m => m.id === assignment.memberId);
        if (member) {
          await apiRequest("PATCH", `/api/members/${assignment.memberId}`, {
            ...member,
            meetingGroup: assignment.group,
          });
        }
      }
    },
    onSuccess: () => {
      refetchMembers();
      toast({ title: "자동 조편성이 완료되었습니다" });
    },
    onError: (error: Error) => {
      toast({ 
        title: error.message || "자동 조편성에 실패했습니다", 
        variant: "destructive" 
      });
    },
  });

  const handleAutoAssign = () => {
    if (getUnassignedMembers().length === 0) {
      toast({ 
        title: "배정할 회원이 없습니다", 
        variant: "destructive" 
      });
      return;
    }
    autoAssignGroupsMutation.mutate();
  };

  const handleSelectAllUnassigned = async (checked: boolean) => {
    if (!meeting?.id) return;
    
    const unassigned = getUnassignedMembers();
    
    if (checked) {
      // 전체 선택: 모든 미배정 회원을 참가자로 추가
      const membersToAdd = unassigned.filter(member => {
        const existingEntry = localEntries.find(e => e.memberId === member.id);
        return !existingEntry;
      });
      
      await Promise.all(
        membersToAdd.map(member => 
          createEntryMutation.mutateAsync({ memberId: member.id, meetingId: meeting.id })
        )
      );
    } else {
      // 전체 해제: 모든 미배정 회원의 참가를 취소
      const entriesToDelete = unassigned
        .map(member => localEntries.find(e => e.memberId === member.id))
        .filter((entry): entry is MeetingEntry => entry !== undefined);
      
      await Promise.all(
        entriesToDelete.map(entry => deleteEntryMutation.mutateAsync(entry.id))
      );
    }
  };

  const areAllUnassignedSelected = () => {
    const unassigned = getUnassignedMembers();
    if (unassigned.length === 0) return false;
    return unassigned.every(member => isParticipating(member.id));
  };

  const areAllGroupMembersSelected = (group: string) => {
    const groupMembers = getMembersByGroup(group);
    if (groupMembers.length === 0) return false;
    return groupMembers.every(member => isParticipating(member.id));
  };

  const handleSelectAllGroupMembers = async (group: string, checked: boolean) => {
    if (!meeting?.id) return;
    
    const groupMembers = getMembersByGroup(group);
    
    if (checked) {
      // 전체 선택: 조의 모든 회원을 참가자로 추가
      const membersToAdd = groupMembers.filter(member => {
        const existingEntry = localEntries.find(e => e.memberId === member.id);
        return !existingEntry;
      });
      
      await Promise.all(
        membersToAdd.map(member => 
          createEntryMutation.mutateAsync({ memberId: member.id, meetingId: meeting.id })
        )
      );
    } else {
      // 전체 해제: 조의 모든 회원의 참가를 취소
      const entriesToDelete = groupMembers
        .map(member => localEntries.find(e => e.memberId === member.id))
        .filter((entry): entry is MeetingEntry => entry !== undefined);
      
      await Promise.all(
        entriesToDelete.map(entry => deleteEntryMutation.mutateAsync(entry.id))
      );
    }
  };

  const getMembersByGroup = (group: string) => {
    return members
      .filter((m) => m.meetingGroup === group)
      .sort((a, b) => a.name.localeCompare(b.name, 'ko')); // 가나다 순 정렬
  };

  const getUnassignedMembers = () => {
    return members
      .filter((m) => !m.meetingGroup)
      .sort((a, b) => a.name.localeCompare(b.name, 'ko')); // 가나다 순 정렬
  };

  const isParticipating = (memberId: string) => {
    return localEntries.some(e => e.memberId === memberId);
  };

  const getEntryForMember = (memberId: string) => {
    return localEntries.find(e => e.memberId === memberId);
  };

  const getMemberName = (memberId: string) => {
    return members.find((m) => m.id === memberId)?.name || "Unknown";
  };

  const isLoading = membersLoading || meetingLoading || entriesLoading;

  return (
    <div className="container mx-auto p-4 max-w-6xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/">
          <Button variant="ghost" size="icon" data-testid="button-back">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-xl font-semibold">월례회 관리</h1>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <Select value={selectedYear} onValueChange={setSelectedYear}>
          <SelectTrigger className="w-24" data-testid="select-year">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {years.map((year) => (
              <SelectItem key={year} value={year}>
                {year}년
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={selectedMonth} onValueChange={setSelectedMonth}>
          <SelectTrigger className="w-20" data-testid="select-month">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {months.map((month) => (
              <SelectItem key={month} value={month}>
                {parseInt(month)}월
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {isAdmin && !meeting && !meetingLoading && (
          <Button
            onClick={() => createMeetingMutation.mutate()}
            disabled={createMeetingMutation.isPending}
            data-testid="button-create-meeting"
          >
            <Plus className="h-4 w-4 mr-1" />
            월례회 생성
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64 w-full" />
            ))}
          </div>
        </div>
      ) : !meeting ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            {selectedYear}년 {parseInt(selectedMonth)}월 월례회가 없습니다.
            <br />
            위의 버튼을 눌러 월례회를 생성해주세요.
          </CardContent>
        </Card>
      ) : (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 max-w-lg">
            <TabsTrigger value="groups" data-testid="tab-groups">
              <Users className="h-4 w-4 mr-1" />
              조별 참가자
            </TabsTrigger>
            <TabsTrigger value="print" data-testid="tab-print">
              <Printer className="h-4 w-4 mr-1" />
              인쇄/명단
            </TabsTrigger>
            <TabsTrigger value="status" data-testid="tab-status" asChild>
              <a href="https://tennisboom.kr/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1">
                대진표
                <ExternalLink className="h-3 w-3" />
              </a>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="groups" className="mt-6">
            <p className="text-sm text-muted-foreground mb-4">
              체크된 회원만 이번 달 시합에 참가합니다. 조 이동은 회원 옆 화살표 버튼을 클릭하세요.
            </p>
            <div className="overflow-x-auto pb-4">
              <div className="flex gap-3 min-w-max">
                {MEETING_GROUPS.map((group) => (
                  <Card key={group} className="min-h-[300px] w-[200px] flex-shrink-0">
                    <CardHeader className="py-3 px-3">
                      <div className="flex items-center justify-center gap-2">
                        {isAdmin && getMembersByGroup(group).length > 0 && (
                          <Checkbox
                            checked={areAllGroupMembersSelected(group)}
                            onCheckedChange={(checked) => handleSelectAllGroupMembers(group, !!checked)}
                            data-testid={`checkbox-select-all-${group}`}
                          />
                        )}
                        <CardTitle className="text-center text-lg font-bold">
                          {group}조 ({getMembersByGroup(group).length}명)
                        </CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="px-2 py-1">
                      <div className="space-y-1">
                        {getMembersByGroup(group).map((member) => {
                          const entry = getEntryForMember(member.id);
                          return (
                            <div
                              key={member.id}
                              className="flex items-center gap-1 py-1 px-1 rounded hover-elevate"
                              data-testid={`member-row-${member.id}`}
                            >
                              <Checkbox
                                checked={isParticipating(member.id)}
                                onCheckedChange={(checked) =>
                                  handleParticipationToggle(member.id, !!checked)
                                }
                                disabled={!isAdmin}
                                data-testid={`checkbox-participate-${member.id}`}
                              />
                              <span className="flex-1 text-sm truncate">
                                {member.name}
                              </span>
                              {entry && isAdmin && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className={`h-6 w-6 ${entry.notes ? "text-primary" : "text-muted-foreground"}`}
                                  onClick={() => handleNotesClick(entry)}
                                  data-testid={`button-notes-${member.id}`}
                                >
                                  <MessageSquare className="h-3 w-3" />
                                </Button>
                              )}
                              {isAdmin && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6 text-muted-foreground"
                                  onClick={() => handleMoveClick(member)}
                                  data-testid={`button-move-${member.id}`}
                                >
                                  <MoveRight className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          );
                        })}
                        {getMembersByGroup(group).length === 0 && (
                          <div className="text-center text-muted-foreground text-xs py-4">
                            회원 없음
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <Card className="mt-6">
              <CardHeader className="py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {isAdmin && getUnassignedMembers().length > 0 && (
                      <Checkbox
                        checked={areAllUnassignedSelected()}
                        onCheckedChange={(checked) => handleSelectAllUnassigned(!!checked)}
                        data-testid="checkbox-select-all-unassigned"
                      />
                    )}
                    <CardTitle className="text-sm font-medium">미배정 회원 ({getUnassignedMembers().length}명)</CardTitle>
                  </div>
                  {isAdmin && getUnassignedMembers().length > 0 && (
                    <Button
                      onClick={handleAutoAssign}
                      disabled={autoAssignGroupsMutation.isPending}
                      size="sm"
                      variant="outline"
                      data-testid="button-auto-assign"
                    >
                      {autoAssignGroupsMutation.isPending ? "배정 중..." : "자동 조편성"}
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {getUnassignedMembers().length === 0 ? (
                    <span className="text-muted-foreground text-sm">
                      모든 회원이 조에 배정되었습니다
                    </span>
                  ) : (
                    getUnassignedMembers().map((member) => (
                      <div
                        key={member.id}
                        className={`flex items-center gap-1 px-2 py-1 bg-muted rounded text-sm ${isAdmin ? "hover-elevate cursor-pointer" : ""}`}
                        onClick={isAdmin ? () => handleMoveClick(member) : undefined}
                        data-testid={`unassigned-member-${member.id}`}
                      >
                        {member.name}
                        {isAdmin && <MoveRight className="h-3 w-3 text-muted-foreground" />}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="print" className="mt-6">
            <style>{`
              @media print {
                @page {
                  margin: 15mm;
                }
                body {
                  print-color-adjust: exact;
                  -webkit-print-color-adjust: exact;
                }
                .print-container {
                  page-break-inside: avoid;
                }
                .print-group-card {
                  page-break-inside: avoid;
                  break-inside: avoid;
                }
              }
            `}</style>
            <div className="flex justify-end mb-4 print:hidden">
              <Button onClick={() => window.print()} data-testid="button-print">
                <Printer className="h-4 w-4 mr-1" />
                인쇄하기
              </Button>
            </div>
            <Card className="print:shadow-none print:border-none print-container">
              <CardHeader className="py-3 print:py-4">
                <CardTitle className="text-center text-lg print:text-xl print:font-bold">
                  {selectedYear}년 {parseInt(selectedMonth)}월 월례회 참가자 명단
                </CardTitle>
              </CardHeader>
              <CardContent className="print:p-4">
                <div className="overflow-x-auto pb-4 print:overflow-visible">
                  <div className="flex gap-3 min-w-max md:grid md:grid-cols-3 lg:grid-cols-6 md:min-w-0 print:grid print:grid-cols-3 print:gap-4">
                    {MEETING_GROUPS.map((group) => {
                      const participatingMembers = getMembersByGroup(group).filter(m => isParticipating(m.id));
                      return (
                        <div key={group} className="border rounded-md p-3 print:p-3 print:border-gray-400 print-group-card print:shadow-sm w-[200px] flex-shrink-0 md:w-auto print:w-auto">
                          <h3 className="font-bold text-base mb-2 text-center border-b pb-2 print:text-base print:font-bold print:mb-3 print:pb-2">{group}조 ({participatingMembers.length}명)</h3>
                          <div className="space-y-1 print:space-y-0.5">
                            {participatingMembers.map((member, idx) => (
                              <div key={member.id} className="flex items-center gap-1 text-sm py-0.5 print:text-sm print:py-1" data-testid={`print-member-${member.id}`}>
                                <span className="w-5 text-muted-foreground print:w-5 print:font-medium">{idx + 1}.</span>
                                <span className="print:font-medium">{member.name}</span>
                              </div>
                            ))}
                            {participatingMembers.length === 0 && (
                              <div className="text-center text-muted-foreground text-xs py-2 print:text-sm print:py-4">
                                참가자 없음
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                {MEETING_GROUPS.every(g => getMembersByGroup(g).filter(m => isParticipating(m.id)).length === 0) && (
                  <div className="text-center text-muted-foreground py-8 print:py-12">
                    참가자가 없습니다. 조별 참가자 탭에서 참가자를 선택해주세요.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      <Dialog open={notesDialogOpen} onOpenChange={setNotesDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>
              {selectedEntry ? getMemberName(selectedEntry.memberId) : ""} 메모
            </DialogTitle>
          </DialogHeader>
          <Textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="메모를 입력하세요"
            className="min-h-[100px]"
            data-testid="textarea-notes"
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setNotesDialogOpen(false)}
              data-testid="button-cancel-notes"
            >
              취소
            </Button>
            <Button onClick={handleSaveNotes} data-testid="button-save-notes">
              저장
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={moveDialogOpen} onOpenChange={setMoveDialogOpen}>
        <DialogContent className="sm:max-w-[300px]">
          <DialogHeader>
            <DialogTitle>
              {selectedMember?.name} 조 이동
            </DialogTitle>
          </DialogHeader>
          <div className="text-sm text-muted-foreground mb-4">
            현재 조: {selectedMember?.meetingGroup || "미배정"}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {MEETING_GROUPS.map((group) => (
              <Button
                key={group}
                variant={selectedMember?.meetingGroup === group ? "default" : "outline"}
                onClick={() => handleMoveToGroup(group)}
                disabled={updateMemberGroupMutation.isPending}
                data-testid={`button-move-to-${group}`}
              >
                {group}조
              </Button>
            ))}
            <Button
              variant={!selectedMember?.meetingGroup ? "default" : "outline"}
              onClick={() => handleMoveToGroup(null)}
              disabled={updateMemberGroupMutation.isPending}
              className="col-span-3"
              data-testid="button-move-to-none"
            >
              미배정으로 이동
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
