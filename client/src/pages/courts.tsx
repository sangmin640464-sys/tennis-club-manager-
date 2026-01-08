import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Plus,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Calendar as CalendarIcon,
  Clock,
  Trash2,
  Edit2,
} from "lucide-react";
import { Link } from "wouter";
import { useAdmin } from "@/contexts/admin-context";
import type { ClubEvent, InsertClubEvent } from "@shared/schema";

const eventSchema = z.object({
  title: z.string().min(1, "일정명을 입력해주세요"),
  date: z.string().min(1, "날짜를 선택해주세요"),
  time: z.string().optional(),
  description: z.string().optional(),
});

type EventFormValues = z.infer<typeof eventSchema>;

const DAYS = ["일", "월", "화", "수", "목", "금", "토"];

function getCalendarDays(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = firstDay.getDay();
  
  const days: (number | null)[] = [];
  
  for (let i = 0; i < startDayOfWeek; i++) {
    days.push(null);
  }
  
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }
  
  return days;
}

function formatDateString(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function EventFormDialog({
  event,
  open,
  onOpenChange,
  selectedDate,
}: {
  event?: ClubEvent;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDate?: string;
}) {
  const { toast } = useToast();
  const isEditing = !!event;

  const getDefaultValues = (): EventFormValues => {
    if (event) {
      return {
        title: event.title,
        date: event.date,
        time: event.time || "",
        description: event.description || "",
      };
    }
    return {
      title: "",
      date: selectedDate || new Date().toISOString().split("T")[0],
      time: "",
      description: "",
    };
  };

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: getDefaultValues(),
  });

  useEffect(() => {
    if (open) {
      form.reset(getDefaultValues());
    }
  }, [open, event, selectedDate]);

  const createEvent = useMutation({
    mutationFn: async (data: InsertClubEvent) => {
      return apiRequest("POST", "/api/events", data);
    },
    onSuccess: () => {
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({ title: "일정이 추가되었습니다" });
    },
    onError: () => {
      toast({ title: "일정 추가에 실패했습니다", variant: "destructive" });
    },
  });

  const updateEvent = useMutation({
    mutationFn: async (data: InsertClubEvent) => {
      return apiRequest("PATCH", `/api/events/${event?.id}`, data);
    },
    onSuccess: () => {
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({ title: "일정이 수정되었습니다" });
    },
    onError: () => {
      toast({ title: "일정 수정에 실패했습니다", variant: "destructive" });
    },
  });

  const onSubmit = (data: EventFormValues) => {
    const eventData: InsertClubEvent = {
      title: data.title,
      date: data.date,
      time: data.time || null,
      description: data.description || null,
    };
    
    if (isEditing) {
      updateEvent.mutate(eventData);
    } else {
      createEvent.mutate(eventData);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "일정 수정" : "새 일정"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>일정명</FormLabel>
                  <FormControl>
                    <Input placeholder="일정명 입력" {...field} data-testid="input-event-title" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>날짜</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} data-testid="input-event-date" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="time"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>시간 (선택)</FormLabel>
                  <FormControl>
                    <Input type="time" {...field} data-testid="input-event-time" />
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
                  <FormLabel>설명 (선택)</FormLabel>
                  <FormControl>
                    <Input placeholder="설명 입력" {...field} data-testid="input-event-description" />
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
                disabled={createEvent.isPending || updateEvent.isPending} 
                data-testid="button-submit-event"
              >
                {createEvent.isPending || updateEvent.isPending ? "저장 중..." : "저장"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function Schedule() {
  const { isAdmin } = useAdmin();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ClubEvent | undefined>(undefined);
  const [viewingEvent, setViewingEvent] = useState<ClubEvent | undefined>(undefined);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const { toast } = useToast();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const calendarDays = getCalendarDays(year, month);
  const today = new Date().toISOString().split("T")[0];

  const { data: events = [], isLoading } = useQuery<ClubEvent[]>({
    queryKey: ["/api/events"],
  });

  const deleteEvent = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/events/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({ title: "일정이 삭제되었습니다" });
    },
    onError: () => {
      toast({ title: "일정 삭제에 실패했습니다", variant: "destructive" });
    },
  });

  const navigateMonth = (direction: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  const getEventsForDate = (dateStr: string) => {
    return events.filter(e => e.date === dateStr);
  };

  const handleDayClick = (day: number | null) => {
    if (day === null) return;
    const dateStr = formatDateString(year, month, day);
    setSelectedDate(dateStr);
  };

  const handleAddEvent = () => {
    setEditingEvent(undefined);
    setEventDialogOpen(true);
  };

  const handleEditEvent = (event: ClubEvent) => {
    setEditingEvent(event);
    setEventDialogOpen(true);
  };

  const handleDeleteEvent = (id: string) => {
    if (confirm("이 일정을 삭제하시겠습니까?")) {
      deleteEvent.mutate(id);
    }
  };

  const sortedEvents = [...events].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    if (a.time && b.time) return a.time.localeCompare(b.time);
    if (a.time) return -1;
    if (b.time) return 1;
    return 0;
  });

  const upcomingEvents = sortedEvents.filter(e => e.date >= today);

  return (
    <div className="pb-20 min-h-full bg-background">
      <div className="p-6 space-y-6 max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold" data-testid="text-page-title">클럽 일정</h1>
              <p className="text-sm text-muted-foreground">정기모임 및 주요 행사를 확인합니다</p>
            </div>
          </div>
          {isAdmin && (
            <Button onClick={handleAddEvent} data-testid="button-new-event">
              <Plus className="h-4 w-4 mr-2" />
              일정 추가
            </Button>
          )}
        </div>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigateMonth(-1)}
                data-testid="button-prev-month"
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <h2 className="text-lg font-semibold" data-testid="text-current-month">
                {year}년 {month + 1}월
              </h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigateMonth(1)}
                data-testid="button-next-month"
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>
            
            <div className="grid grid-cols-7 gap-1 mb-2">
              {DAYS.map((day, i) => (
                <div 
                  key={day} 
                  className={`text-center text-sm font-medium py-2 ${
                    i === 0 ? "text-red-500" : i === 6 ? "text-blue-500" : "text-muted-foreground"
                  }`}
                >
                  {day}
                </div>
              ))}
            </div>
            
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day, index) => {
                if (day === null) {
                  return <div key={`empty-${index}`} className="aspect-square" />;
                }
                
                const dateStr = formatDateString(year, month, day);
                const dayEvents = getEventsForDate(dateStr);
                const isToday = dateStr === today;
                const isSelected = dateStr === selectedDate;
                const dayOfWeek = (index % 7);
                
                return (
                  <button
                    key={day}
                    onClick={() => handleDayClick(day)}
                    className={`
                      aspect-square p-1 rounded-md text-sm relative
                      hover-elevate active-elevate-2
                      ${isToday ? "bg-primary text-primary-foreground" : ""}
                      ${isSelected && !isToday ? "bg-accent" : ""}
                      ${dayOfWeek === 0 && !isToday ? "text-red-500" : ""}
                      ${dayOfWeek === 6 && !isToday ? "text-blue-500" : ""}
                    `}
                    data-testid={`button-day-${day}`}
                  >
                    <span className="block">{day}</span>
                    {dayEvents.length > 0 && (
                      <span className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full ${isToday ? "bg-primary-foreground" : "bg-primary"}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            {selectedDate ? `${selectedDate} 일정` : "다가오는 일정"}
          </h3>
          
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {(selectedDate ? getEventsForDate(selectedDate) : upcomingEvents).length === 0 ? (
                <Card>
                  <CardContent className="p-4 text-center text-muted-foreground">
                    {selectedDate ? "이 날짜에 등록된 일정이 없습니다" : "다가오는 일정이 없습니다"}
                  </CardContent>
                </Card>
              ) : (
                (selectedDate ? getEventsForDate(selectedDate) : upcomingEvents).map((event) => (
                  <Card 
                    key={event.id} 
                    className="hover-elevate cursor-pointer"
                    onClick={() => {
                      setViewingEvent(event);
                      setViewDialogOpen(true);
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setViewingEvent(event);
                                setViewDialogOpen(true);
                              }}
                              className="font-medium hover:text-primary transition-colors text-left"
                              data-testid={`text-event-title-${event.id}`}
                            >
                              {event.title}
                            </button>
                            {!selectedDate && (
                              <span className="text-sm text-muted-foreground">
                                {event.date}
                              </span>
                            )}
                            {event.time && (
                              <span className="text-sm text-muted-foreground flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {event.time}
                              </span>
                            )}
                          </div>
                          {event.description && (
                            <p className="text-sm text-muted-foreground mt-1 truncate">
                              {event.description}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          {isAdmin && (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEditEvent(event)}
                                data-testid={`button-edit-event-${event.id}`}
                              >
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteEvent(event.id)}
                                data-testid={`button-delete-event-${event.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>

        <EventFormDialog
          event={editingEvent}
          open={eventDialogOpen}
          onOpenChange={setEventDialogOpen}
          selectedDate={selectedDate || undefined}
        />

        {/* 일정 상세 정보 다이얼로그 */}
        <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>일정 상세 정보</DialogTitle>
            </DialogHeader>
            {viewingEvent && (
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">일정명</p>
                  <p className="text-base font-semibold">{viewingEvent.title}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">날짜</p>
                    <p className="text-base">{viewingEvent.date}</p>
                  </div>
                  {viewingEvent.time && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">시간</p>
                      <p className="text-base flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {viewingEvent.time}
                      </p>
                    </div>
                  )}
                </div>
                {viewingEvent.description && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">설명</p>
                    <p className="text-base whitespace-pre-wrap">{viewingEvent.description}</p>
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
                        handleEditEvent(viewingEvent);
                      }}
                    >
                      <Edit2 className="h-4 w-4 mr-2" />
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
