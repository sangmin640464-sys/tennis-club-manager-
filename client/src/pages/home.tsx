import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import {
  UserCircle2,
  Wallet,
  CalendarDays,
  Trophy,
  Users2,
  Cog,
  ChevronRight,
} from "lucide-react";

const menuItems = [
  {
    title: "회원 명부",
    description: "회원 목록 관리",
    icon: UserCircle2,
    href: "/members",
    gradient: "from-blue-500 to-blue-600",
  },
  {
    title: "회비 관리",
    description: "수입/지출 관리",
    icon: Wallet,
    href: "/payments",
    gradient: "from-emerald-500 to-teal-600",
  },
  {
    title: "클럽 일정",
    description: "행사 일정 확인",
    icon: CalendarDays,
    href: "/courts",
    gradient: "from-orange-500 to-amber-600",
  },
  {
    title: "단체전",
    description: "조 편성 관리",
    icon: Trophy,
    href: "/team-match",
    gradient: "from-violet-500 to-purple-600",
  },
  {
    title: "월례회",
    description: "월례회 관리",
    icon: Users2,
    href: "/monthly-meeting",
    gradient: "from-pink-500 to-rose-600",
  },
  {
    title: "관리자 모드",
    description: "클럽 설정 관리",
    icon: Cog,
    href: "/settings",
    gradient: "from-slate-500 to-slate-600",
  },
];

export default function Home() {
  return (
    <div className="min-h-full bg-background">
      <div className="container max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-12 lg:py-16">
        {/* Mobile Header */}
        <div className="text-center mb-4 sm:mb-10 lg:hidden">
          <h1 className="text-xl font-bold tracking-tight text-foreground mb-0.5">
            범서클럽 관리 시스템
          </h1>
          <p className="text-primary text-[11px] font-medium">
            테니스 클럽 <span className="text-muted-foreground">lsm ver.1.1</span>
          </p>
        </div>

        {/* Desktop Header */}
        <div className="hidden lg:block text-center mb-12">
          <h1 className="text-5xl font-semibold tracking-tight text-foreground mb-4">
            범서클럽 관리 시스템
          </h1>
          <p className="text-muted-foreground text-lg">
            범서 테니스 클럽의 회원, 회비, 일정을 효율적으로 관리하세요
          </p>
          <p className="text-muted-foreground/60 text-sm mt-2">lsm ver.1.1</p>
        </div>

        {/* Mobile Grid - 2 columns, compact */}
        <div className="grid grid-cols-2 gap-2.5 sm:hidden">
          {menuItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Card
                className="hover-elevate cursor-pointer h-full transition-all duration-200 overflow-visible"
                data-testid={`card-${item.title.replace(/\s/g, "-")}`}
              >
                <CardContent className="p-3 flex flex-col items-center text-center">
                  <div className={`bg-gradient-to-br ${item.gradient} p-2.5 rounded-xl mb-2 shadow-md`}>
                    <item.icon className="h-5 w-5 text-white" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-semibold text-foreground text-[13px] leading-tight">
                    {item.title}
                  </h3>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Tablet/Desktop Grid */}
        <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {menuItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Card
                className="hover-elevate cursor-pointer h-full transition-all duration-200 overflow-visible"
                data-testid={`card-${item.title.replace(/\s/g, "-")}-desktop`}
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-5">
                    <div className={`bg-gradient-to-br ${item.gradient} p-4 rounded-2xl shadow-lg`}>
                      <item.icon className="h-6 w-6 text-white" strokeWidth={1.5} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground text-lg mb-1">
                        {item.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground/40" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
