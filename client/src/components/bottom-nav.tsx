import { Link, useLocation } from "wouter";
import {
  Home,
  Users,
  CreditCard,
  Calendar,
  ListOrdered,
  Heart,
} from "lucide-react";

const navItems = [
  { icon: Home, label: "홈", href: "/" },
  { icon: Users, label: "명부", href: "/members" },
  { icon: CreditCard, label: "회비관리", href: "/payments" },
  { icon: Calendar, label: "일정", href: "/courts" },
  { icon: ListOrdered, label: "단체전", href: "/team-match" },
  { icon: Heart, label: "월례회", href: "/monthly-meeting" },
];

export function BottomNav() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-background border-t z-50">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <button
                className={`flex flex-col items-center justify-center gap-1 px-3 py-2 min-w-[60px] ${
                  isActive
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-muted-foreground"
                }`}
                data-testid={`nav-${item.label}`}
              >
                <item.icon className="h-5 w-5" />
                <span className="text-xs">{item.label}</span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
