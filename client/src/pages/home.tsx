import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import {
  Users,
  CreditCard,
  Calendar,
  ListOrdered,
  Heart,
  Settings,
  ChevronRight,
} from "lucide-react";

const menuItems = [
  {
    title: "회원 명부",
    description: "전체 회원 목록을 확인하고 관리합니다",
    icon: Users,
    href: "/members",
    iconBg: "bg-blue-500",
  },
  {
    title: "회비 관리",
    description: "클럽 자산 및 수입/지출을 관리합니다",
    icon: CreditCard,
    href: "/payments",
    iconBg: "bg-emerald-500",
  },
  {
    title: "클럽 일정",
    description: "정기모임 및 주요 행사를 확인합니다",
    icon: Calendar,
    href: "/courts",
    iconBg: "bg-orange-500",
  },
  {
    title: "단체전 관리",
    description: "단체전 조를 편성하고 관리합니다",
    icon: ListOrdered,
    href: "/team-match",
    iconBg: "bg-purple-500",
  },
  {
    title: "월례회 관리",
    description: "월례회 조를 편성하고 관리합니다",
    icon: Heart,
    href: "/monthly-meeting",
    iconBg: "bg-rose-500",
  },
  {
    title: "관리자 모드",
    description: "회원 정보 수정, 회비 납부 등 핵심 기능을 관리합니다",
    icon: Settings,
    href: "/settings",
    iconBg: "bg-gray-500",
  },
];

export default function Home() {
  return (
    <div className="min-h-full bg-background">
      <div className="container max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <div className="text-center mb-8 sm:mb-12 lg:mb-16 lg:hidden">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground mb-2 sm:mb-3">
            범서 테니스 클럽
          </h1>
          <p className="text-primary text-sm sm:text-base font-medium">
            클럽 관리 시스템
          </p>
        </div>

        <div className="hidden lg:block text-center mb-12">
          <h1 className="text-5xl font-semibold tracking-tight text-foreground mb-4">
            클럽 관리 시스템
          </h1>
          <p className="text-muted-foreground text-lg">
            범서 테니스 클럽의 회원, 회비, 일정을 효율적으로 관리하세요
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
          {menuItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Card
                className="hover-elevate cursor-pointer h-full transition-all duration-200"
                data-testid={`card-${item.title.replace(/\s/g, "-")}`}
              >
                <CardContent className="p-5 sm:p-6">
                  <div className="flex items-center gap-4 sm:gap-5">
                    <div className={`${item.iconBg} p-3 sm:p-3.5 rounded-xl sm:rounded-2xl`}>
                      <item.icon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground text-base sm:text-lg mb-0.5 sm:mb-1">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground/50 hidden sm:block" />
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
