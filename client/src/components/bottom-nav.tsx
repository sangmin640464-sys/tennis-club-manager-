import { Link, useLocation } from "wouter";
import {
  Home,
  Users,
  CreditCard,
  Calendar,
  ListOrdered,
  Trophy,
  Settings,
} from "lucide-react";

const navItems = [
  { icon: Home, label: "홈", href: "/" },
  { icon: Users, label: "회원", href: "/members" },
  { icon: CreditCard, label: "예산", href: "/payments" },
  { icon: Calendar, label: "일정", href: "/courts" },
  { icon: ListOrdered, label: "단체전", href: "/team-match" },
  { icon: Trophy, label: "월례회", href: "/monthly-meeting" },
  { icon: Settings, label: "관리자", href: "/settings" },
];

export function BottomNav() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-xl border-t z-50 lg:hidden print:hidden">
      <div className="flex items-center justify-around h-16 max-w-xl mx-auto px-1 safe-area-pb">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <button
                className={`flex flex-col items-center justify-center gap-1 px-2 py-2 min-w-[48px] rounded-lg transition-colors ${
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid={`nav-${item.label}`}
              >
                <item.icon className={`h-5 w-5 ${isActive ? "stroke-[2.5px]" : ""}`} />
                <span className={`text-[9px] font-medium ${isActive ? "font-semibold" : ""}`}>
                  {item.label}
                </span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function DesktopNav() {
  const [location] = useLocation();

  return (
    <nav className="hidden lg:flex fixed top-0 left-0 right-0 bg-background/80 backdrop-blur-xl border-b z-50 h-16 print:!hidden">
      <div className="flex items-center justify-between w-full max-w-7xl mx-auto px-8">
        <Link href="/">
          <span className="font-semibold text-xl tracking-tight">범서 테니스 클럽</span>
        </Link>
        <div className="flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <button
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                  data-testid={`desktop-nav-${item.label}`}
                >
                  <item.icon className="h-4 w-4" />
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
