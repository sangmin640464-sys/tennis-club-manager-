import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import {
  Users,
  Calendar,
  DollarSign,
  TrendingUp,
  Plus,
  Clock,
  UserPlus,
} from "lucide-react";
import type { Member, Booking, Court, Payment } from "@shared/schema";

function StatCard({
  title,
  value,
  icon: Icon,
  description,
  loading,
}: {
  title: string;
  value: string | number;
  icon: typeof Users;
  description?: string;
  loading?: boolean;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <>
            <div className="text-2xl font-semibold" data-testid={`stat-${title.toLowerCase().replace(/\s/g, "-")}`}>
              {value}
            </div>
            {description && (
              <p className="text-xs text-muted-foreground mt-1">{description}</p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

function TodaySchedule({
  bookings,
  courts,
  members,
  loading,
}: {
  bookings: Booking[];
  courts: Court[];
  members: Member[];
  loading: boolean;
}) {
  const today = new Date().toISOString().split("T")[0];
  const todaysBookings = bookings
    .filter((b) => b.date === today && b.status !== "cancelled")
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const getCourtName = (courtId: string) =>
    courts.find((c) => c.id === courtId)?.name || "Unknown";
  const getMemberName = (memberId: string) =>
    members.find((m) => m.id === memberId)?.name || "Unknown";

  return (
    <Card className="col-span-full lg:col-span-2">
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Clock className="h-5 w-5" />
          오늘의 예약
        </CardTitle>
        <Link href="/courts">
          <Button variant="outline" size="sm" data-testid="button-view-all-bookings">
            전체보기
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : todaysBookings.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>오늘 예약된 코트가 없습니다</p>
          </div>
        ) : (
          <div className="space-y-3">
            {todaysBookings.slice(0, 5).map((booking) => (
              <div
                key={booking.id}
                className="flex items-center justify-between gap-4 p-3 rounded-md bg-muted/50"
                data-testid={`booking-item-${booking.id}`}
              >
                <div className="flex items-center gap-3">
                  <div className="font-mono text-sm bg-background px-2 py-1 rounded">
                    {booking.startTime}
                  </div>
                  <div>
                    <div className="font-medium">{getCourtName(booking.courtId)}</div>
                    <div className="text-sm text-muted-foreground">
                      {getMemberName(booking.memberId)}
                    </div>
                  </div>
                </div>
                <Badge
                  variant={booking.status === "confirmed" ? "default" : "secondary"}
                >
                  {booking.status === "confirmed" ? "확정" : "완료"}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function RecentMembers({
  members,
  loading,
}: {
  members: Member[];
  loading: boolean;
}) {
  const recentMembers = [...members]
    .sort((a, b) => new Date(b.joinDate).getTime() - new Date(a.joinDate).getTime())
    .slice(0, 5);

  return (
    <Card className="col-span-full lg:col-span-1">
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <UserPlus className="h-5 w-5" />
          최근 가입 회원
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : recentMembers.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>등록된 회원이 없습니다</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between gap-2 p-2"
                data-testid={`member-item-${member.id}`}
              >
                <div>
                  <div className="font-medium">{member.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {member.joinDate}
                  </div>
                </div>
                <Badge
                  variant={member.status === "active" ? "default" : "secondary"}
                  className="text-xs"
                >
                  {member.membershipType === "vip"
                    ? "VIP"
                    : member.membershipType === "premium"
                    ? "프리미엄"
                    : "일반"}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { data: members = [], isLoading: membersLoading } = useQuery<Member[]>({
    queryKey: ["/api/members"],
  });

  const { data: bookings = [], isLoading: bookingsLoading } = useQuery<Booking[]>({
    queryKey: ["/api/bookings"],
  });

  const { data: courts = [], isLoading: courtsLoading } = useQuery<Court[]>({
    queryKey: ["/api/courts"],
  });

  const { data: payments = [], isLoading: paymentsLoading } = useQuery<Payment[]>({
    queryKey: ["/api/payments"],
  });

  const isLoading = membersLoading || bookingsLoading || courtsLoading || paymentsLoading;

  const activeMembers = members.filter((m) => m.status === "active").length;
  const today = new Date().toISOString().split("T")[0];
  const todaysBookings = bookings.filter((b) => b.date === today && b.status !== "cancelled").length;
  const totalRevenue = payments.filter((p) => p.status === "paid").reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">대시보드</h1>
          <p className="text-muted-foreground">테니스 클럽 운영 현황을 한눈에 확인하세요</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/courts">
            <Button data-testid="button-quick-booking">
              <Plus className="h-4 w-4 mr-2" />
              코트 예약
            </Button>
          </Link>
          <Link href="/members">
            <Button variant="outline" data-testid="button-add-member">
              <UserPlus className="h-4 w-4 mr-2" />
              회원 추가
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="활성 회원"
          value={activeMembers}
          icon={Users}
          description={`총 ${members.length}명 중`}
          loading={isLoading}
        />
        <StatCard
          title="오늘 예약"
          value={todaysBookings}
          icon={Calendar}
          description="진행 예정"
          loading={isLoading}
        />
        <StatCard
          title="이용 가능 코트"
          value={courts.filter((c) => c.status === "available").length}
          icon={TrendingUp}
          description={`총 ${courts.length}개 코트`}
          loading={isLoading}
        />
        <StatCard
          title="총 수익"
          value={`₩${totalRevenue.toLocaleString()}`}
          icon={DollarSign}
          description="결제 완료 기준"
          loading={isLoading}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <TodaySchedule
          bookings={bookings}
          courts={courts}
          members={members}
          loading={isLoading}
        />
        <RecentMembers members={members} loading={isLoading} />
      </div>
    </div>
  );
}
