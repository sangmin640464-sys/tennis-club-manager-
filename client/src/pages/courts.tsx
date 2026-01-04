import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  DialogTrigger,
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
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  ArrowLeft,
} from "lucide-react";
import { Link } from "wouter";
import type { Court, Booking, Member, InsertBooking } from "@shared/schema";

const bookingSchema = z.object({
  courtId: z.string().min(1, "코트를 선택해주세요"),
  memberId: z.string().min(1, "회원을 선택해주세요"),
  date: z.string().min(1, "날짜를 선택해주세요"),
  startTime: z.string().min(1, "시작 시간을 선택해주세요"),
  endTime: z.string().min(1, "종료 시간을 선택해주세요"),
  status: z.string().default("confirmed"),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

const timeSlots = [
  "06:00", "07:00", "08:00", "09:00", "10:00", "11:00",
  "12:00", "13:00", "14:00", "15:00", "16:00", "17:00",
  "18:00", "19:00", "20:00", "21:00",
];

function getWeekDates(startDate: Date): Date[] {
  const dates: Date[] = [];
  const start = new Date(startDate);
  start.setDate(start.getDate() - start.getDay());
  for (let i = 0; i < 7; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    dates.push(date);
  }
  return dates;
}

function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

function formatDisplayDate(date: Date): string {
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  return `${date.getMonth() + 1}/${date.getDate()} (${days[date.getDay()]})`;
}

function CourtCard({ court, bookings }: { court: Court; bookings: Booking[] }) {
  const today = formatDate(new Date());
  const todaysBookings = bookings.filter(
    (b) => b.courtId === court.id && b.date === today && b.status !== "cancelled"
  );

  return (
    <Card className="overflow-visible">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-md bg-primary/10">
            <CircleDot className="h-4 w-4 text-primary" />
          </div>
          <div>
            <CardTitle className="text-base">{court.name}</CardTitle>
            <p className="text-xs text-muted-foreground capitalize">{court.type}</p>
          </div>
        </div>
        <Badge
          variant={court.status === "available" ? "default" : "secondary"}
        >
          {court.status === "available" ? "이용가능" : "점검중"}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">시간당</span>
          <span className="font-medium">₩{court.hourlyRate.toLocaleString()}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">오늘 예약</span>
          <span className="font-medium">{todaysBookings.length}건</span>
        </div>
      </CardContent>
    </Card>
  );
}

function BookingGrid({
  courts,
  bookings,
  members,
  weekDates,
  selectedDate,
  onDateChange,
}: {
  courts: Court[];
  bookings: Booking[];
  members: Member[];
  weekDates: Date[];
  selectedDate: Date;
  onDateChange: (date: Date) => void;
}) {
  const selectedDateStr = formatDate(selectedDate);

  const getBooking = (courtId: string, time: string) => {
    return bookings.find(
      (b) =>
        b.courtId === courtId &&
        b.date === selectedDateStr &&
        b.startTime <= time &&
        b.endTime > time &&
        b.status !== "cancelled"
    );
  };

  const getMemberName = (memberId: string) =>
    members.find((m) => m.id === memberId)?.name || "Unknown";

  return (
    <Card className="col-span-full overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between gap-2 border-b">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          주간 예약 현황
        </CardTitle>
        <div className="flex items-center gap-2">
          {weekDates.map((date) => (
            <Button
              key={date.toISOString()}
              variant={formatDate(date) === selectedDateStr ? "default" : "outline"}
              size="sm"
              onClick={() => onDateChange(date)}
              className="min-w-[70px]"
              data-testid={`button-date-${formatDate(date)}`}
            >
              {formatDisplayDate(date)}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/30">
              <tr>
                <th className="p-3 text-left font-medium text-muted-foreground w-20">
                  <Clock className="h-4 w-4 inline-block mr-1" />
                  시간
                </th>
                {courts.map((court) => (
                  <th
                    key={court.id}
                    className="p-3 text-center font-medium min-w-[120px]"
                  >
                    {court.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {timeSlots.map((time) => (
                <tr key={time} className="border-b last:border-b-0">
                  <td className="p-3 font-mono text-muted-foreground">{time}</td>
                  {courts.map((court) => {
                    const booking = getBooking(court.id, time);
                    return (
                      <td
                        key={`${court.id}-${time}`}
                        className="p-2 text-center"
                      >
                        {booking ? (
                          <div
                            className="bg-primary/10 text-primary rounded-md px-2 py-1 text-xs font-medium truncate"
                            title={getMemberName(booking.memberId)}
                          >
                            {getMemberName(booking.memberId)}
                          </div>
                        ) : court.status === "available" ? (
                          <div className="text-muted-foreground/50">-</div>
                        ) : (
                          <div className="text-destructive/50 text-xs">점검</div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function NewBookingDialog({
  courts,
  members,
  open,
  onOpenChange,
}: {
  courts: Court[];
  members: Member[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const getDefaultValues = () => ({
    courtId: "",
    memberId: "",
    date: formatDate(new Date()),
    startTime: "",
    endTime: "",
    status: "confirmed",
  });

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: getDefaultValues(),
  });

  useEffect(() => {
    if (open) {
      form.reset(getDefaultValues());
    }
  }, [open]);

  const createBooking = useMutation({
    mutationFn: async (data: InsertBooking) => {
      return apiRequest("POST", "/api/bookings", data);
    },
    onSuccess: () => {
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      toast({ title: "예약이 완료되었습니다" });
    },
    onError: () => {
      toast({ title: "예약에 실패했습니다", variant: "destructive" });
    },
  });

  const onSubmit = (data: BookingFormValues) => {
    createBooking.mutate(data as InsertBooking);
  };

  const availableCourts = courts.filter((c) => c.status === "available");
  const activeMembers = members.filter((m) => m.status === "active");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>새 예약</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="courtId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>코트</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-court">
                        <SelectValue placeholder="코트 선택" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availableCourts.map((court) => (
                        <SelectItem key={court.id} value={court.id}>
                          {court.name} - ₩{court.hourlyRate.toLocaleString()}/시간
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
              name="memberId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>회원</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-member">
                        <SelectValue placeholder="회원 선택" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {activeMembers.map((member) => (
                        <SelectItem key={member.id} value={member.id}>
                          {member.name}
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
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>날짜</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} data-testid="input-date" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>시작 시간</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-start-time">
                          <SelectValue placeholder="시작" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {timeSlots.map((time) => (
                          <SelectItem key={time} value={time}>
                            {time}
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
                name="endTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>종료 시간</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-end-time">
                          <SelectValue placeholder="종료" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {timeSlots.map((time) => (
                          <SelectItem key={time} value={time}>
                            {time}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
              <Button type="submit" disabled={createBooking.isPending} data-testid="button-submit-booking">
                {createBooking.isPending ? "예약 중..." : "예약하기"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function Courts() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const weekDates = getWeekDates(selectedDate);

  const { data: courts = [], isLoading: courtsLoading } = useQuery<Court[]>({
    queryKey: ["/api/courts"],
  });

  const { data: bookings = [], isLoading: bookingsLoading } = useQuery<Booking[]>({
    queryKey: ["/api/bookings"],
  });

  const { data: members = [], isLoading: membersLoading } = useQuery<Member[]>({
    queryKey: ["/api/members"],
  });

  const isLoading = courtsLoading || bookingsLoading || membersLoading;

  const navigateWeek = (direction: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + direction * 7);
    setSelectedDate(newDate);
  };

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
              <h1 className="text-xl font-bold" data-testid="text-page-title">클럽 일정</h1>
              <p className="text-sm text-muted-foreground">정기모임 및 주요 행사를 확인합니다</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigateWeek(-1)}
              data-testid="button-prev-week"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigateWeek(1)}
              data-testid="button-next-week"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button onClick={() => setBookingDialogOpen(true)} data-testid="button-new-booking">
              <Plus className="h-4 w-4 mr-2" />
              새 예약
            </Button>
          </div>
        </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading
          ? [1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardHeader className="pb-3">
                  <Skeleton className="h-5 w-24" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-2/3" />
                </CardContent>
              </Card>
            ))
          : courts.map((court) => (
              <CourtCard key={court.id} court={court} bookings={bookings} />
            ))}
      </div>

      {!isLoading && (
        <BookingGrid
          courts={courts}
          bookings={bookings}
          members={members}
          weekDates={weekDates}
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
        />
      )}

        <NewBookingDialog
          courts={courts}
          members={members}
          open={bookingDialogOpen}
          onOpenChange={setBookingDialogOpen}
        />
      </div>
    </div>
  );
}
