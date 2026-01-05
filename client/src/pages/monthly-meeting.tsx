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
import { ArrowLeft, MessageSquare, Users, Plus, Save } from "lucide-react";
import { Link } from "wouter";
import type { MonthlyMeeting, MeetingEntry, Member } from "@shared/schema";
import { MEETING_GROUPS } from "@shared/schema";

const currentYear = new Date().getFullYear();
const currentMonth = (new Date().getMonth() + 1).toString().padStart(2, "0");

export default function MonthlyMeetingPage() {
  const [selectedYear, setSelectedYear] = useState(currentYear.toString());
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [activeTab, setActiveTab] = useState("groups");
  const [notesDialogOpen, setNotesDialogOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<MeetingEntry | null>(null);
  const [noteText, setNoteText] = useState("");
  const [localEntries, setLocalEntries] = useState<MeetingEntry[]>([]);
  const [hasChanges, setHasChanges] = useState(false);
  const { toast } = useToast();

  const years = Array.from({ length: 5 }, (_, i) => (currentYear - 2 + i).toString());
  const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, "0"));

  const { data: members = [], isLoading: membersLoading } = useQuery<Member[]>({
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
    mutationFn: async (data: { memberId: string; groupName: string; meetingId: string }) => {
      return apiRequest("POST", `/api/monthly-meetings/${data.meetingId}/entries`, {
        memberId: data.memberId,
        groupName: data.groupName,
      });
    },
    onSuccess: () => {
      refetchEntries();
    },
    onError: () => {
      toast({ title: "회원 추가에 실패했습니다", variant: "destructive" });
    },
  });

  const updateEntryMutation = useMutation({
    mutationFn: async (entry: MeetingEntry) => {
      return apiRequest("PATCH", `/api/meeting-entries/${entry.id}`, {
        meetingId: entry.meetingId,
        memberId: entry.memberId,
        groupName: entry.groupName,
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

  const handleAttendanceChange = (entryId: string, checked: boolean) => {
    setLocalEntries((prev) =>
      prev.map((e) =>
        e.id === entryId ? { ...e, attended: checked ? 1 : 0 } : e
      )
    );
    setHasChanges(true);
  };

  const handleNotesClick = (entry: MeetingEntry) => {
    setSelectedEntry(entry);
    setNoteText(entry.notes || "");
    setNotesDialogOpen(true);
  };

  const handleSaveNotes = () => {
    if (selectedEntry) {
      setLocalEntries((prev) =>
        prev.map((e) =>
          e.id === selectedEntry.id ? { ...e, notes: noteText || null } : e
        )
      );
      setHasChanges(true);
      setNotesDialogOpen(false);
    }
  };

  const handleSaveAll = async () => {
    for (const entry of localEntries) {
      const original = entries.find((e) => e.id === entry.id);
      if (
        original &&
        (original.attended !== entry.attended ||
          original.groupName !== entry.groupName ||
          original.notes !== entry.notes)
      ) {
        await updateEntryMutation.mutateAsync(entry);
      }
    }
    setHasChanges(false);
    toast({ title: "변경사항이 저장되었습니다" });
  };

  const handleAddMemberToGroup = async (memberId: string, groupName: string) => {
    if (!meeting?.id) {
      toast({ title: "월례회가 선택되지 않았습니다", variant: "destructive" });
      return;
    }
    await createEntryMutation.mutateAsync({ memberId, groupName, meetingId: meeting.id });
  };

  const getMemberName = (memberId: string) => {
    return members.find((m) => m.id === memberId)?.name || "Unknown";
  };

  const getEntriesByGroup = (groupName: string) => {
    return localEntries.filter((e) => e.groupName === groupName);
  };

  const getUnassignedMembers = () => {
    const assignedIds = new Set(localEntries.map((e) => e.memberId));
    return members.filter((m) => !assignedIds.has(m.id));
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

        {!meeting && !meetingLoading && (
          <Button
            onClick={() => createMeetingMutation.mutate()}
            disabled={createMeetingMutation.isPending}
            data-testid="button-create-meeting"
          >
            <Plus className="h-4 w-4 mr-1" />
            월례회 생성
          </Button>
        )}

        {hasChanges && (
          <Button
            onClick={handleSaveAll}
            disabled={updateEntryMutation.isPending}
            className="ml-auto"
            data-testid="button-save-all"
          >
            <Save className="h-4 w-4 mr-1" />
            저장
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <div className="grid grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => (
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
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="groups" data-testid="tab-groups">
              <Users className="h-4 w-4 mr-1" />
              조 편성
            </TabsTrigger>
            <TabsTrigger value="status" data-testid="tab-status">
              대진표/진행 현황
            </TabsTrigger>
          </TabsList>

          <TabsContent value="groups" className="mt-6">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {MEETING_GROUPS.map((group) => (
                <Card key={group} className="min-h-[300px]">
                  <CardHeader className="py-3 px-3">
                    <CardTitle className="text-center text-lg font-bold">
                      {group}조
                    </CardTitle>
                    <Select
                      onValueChange={(memberId) => handleAddMemberToGroup(memberId, group)}
                    >
                      <SelectTrigger className="w-full text-xs" data-testid={`select-add-member-${group}`}>
                        <SelectValue placeholder="회원 추가" />
                      </SelectTrigger>
                      <SelectContent>
                        {getUnassignedMembers().map((member) => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </CardHeader>
                  <CardContent className="px-2 py-1">
                    <div className="space-y-1">
                      {getEntriesByGroup(group).map((entry) => (
                        <div
                          key={entry.id}
                          className="flex items-center gap-1 py-1 px-1 rounded hover-elevate"
                          data-testid={`entry-row-${entry.id}`}
                        >
                          <Checkbox
                            checked={entry.attended === 1}
                            onCheckedChange={(checked) =>
                              handleAttendanceChange(entry.id, !!checked)
                            }
                            data-testid={`checkbox-attendance-${entry.id}`}
                          />
                          <span className="flex-1 text-sm truncate">
                            {getMemberName(entry.memberId)}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className={`h-6 w-6 ${entry.notes ? "text-primary" : "text-muted-foreground"}`}
                            onClick={() => handleNotesClick(entry)}
                            data-testid={`button-notes-${entry.id}`}
                          >
                            <MessageSquare className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                      {getEntriesByGroup(group).length === 0 && (
                        <div className="text-center text-muted-foreground text-xs py-4">
                          회원 없음
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="mt-6">
              <CardHeader className="py-3">
                <CardTitle className="text-sm font-medium">미배정 회원</CardTitle>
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
                        className="px-2 py-1 bg-muted rounded text-sm"
                        data-testid={`unassigned-member-${member.id}`}
                      >
                        {member.name}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="status" className="mt-6">
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                대진표 및 진행 현황 기능은 준비 중입니다.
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
    </div>
  );
}
