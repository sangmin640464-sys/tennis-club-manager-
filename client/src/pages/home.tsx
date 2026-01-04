import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import {
  Users,
  CreditCard,
  Calendar,
  ListOrdered,
  Heart,
  Settings,
} from "lucide-react";

const menuItems = [
  {
    title: "회원 명부",
    description: "전체 회원 목록을 확인하고 관리합니다.",
    icon: Users,
    href: "/members",
    color: "text-blue-600 dark:text-blue-400",
  },
  {
    title: "회비 관리",
    description: "클럽 자산 및 수입/지출을 관리합니다.",
    icon: CreditCard,
    href: "/payments",
    color: "text-blue-600 dark:text-blue-400",
  },
  {
    title: "클럽 일정",
    description: "정기모임 및 주요 행사를 확인합니다.",
    icon: Calendar,
    href: "/courts",
    color: "text-blue-600 dark:text-blue-400",
  },
  {
    title: "단체전 관리",
    description: "단체전 조를 편성하고 관리합니다.",
    icon: ListOrdered,
    href: "/team-match",
    color: "text-blue-600 dark:text-blue-400",
  },
  {
    title: "월례회 관리",
    description: "월례회 조를 편성하고 관리합니다.",
    icon: Heart,
    href: "/monthly-meeting",
    color: "text-blue-600 dark:text-blue-400",
  },
  {
    title: "관리자 모드",
    description: "회원 정보 수정, 회비 납부 등 핵심 기능을 관리합니다.",
    icon: Settings,
    href: "/settings",
    color: "text-muted-foreground",
  },
];

export default function Home() {
  return (
    <div className="min-h-full bg-background">
      <div className="container max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            범서 테니스 클럽
          </h1>
          <p className="text-blue-600 dark:text-blue-400 text-sm">
            클럽 관리 시스템
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {menuItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Card
                className="hover-elevate cursor-pointer h-full border"
                data-testid={`card-${item.title.replace(/\s/g, "-")}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={item.color}>
                      <item.icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground mb-1">
                        {item.title}
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {item.description}
                      </p>
                    </div>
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
