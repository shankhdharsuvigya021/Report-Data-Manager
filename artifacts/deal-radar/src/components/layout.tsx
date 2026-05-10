import { Link, useLocation } from "wouter";
import { useGetUnreadCount } from "@workspace/api-client-react";
import { Radar, Bell, LayoutDashboard, User, LogOut, type LucideIcon } from "lucide-react";
import { useClerk } from "@clerk/react";
import { Button } from "@/components/ui/button";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon | null;
  badge?: number;
  isDemo?: boolean;
};

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { signOut } = useClerk();
  const { data: unreadCount } = useGetUnreadCount();

  const navItems: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/notifications", label: "Alerts", icon: Bell, badge: unreadCount?.count },
    { href: "/profile", label: "Profile", icon: User },
    { href: "/demo", label: "Demo", icon: null, isDemo: true },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2" data-testid="link-home">
            <Radar className="h-6 w-6 text-primary" />
            <span className="font-serif font-bold text-xl tracking-tight hidden sm:inline-block">
              DealRadar
            </span>
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2">
            {navItems.map((item) => {
              const isActive = location === item.href || (item.isDemo && location.startsWith("/demo"));
              const Icon = item.icon;

              if (item.isDemo) {
                return (
                  <Link key={item.href} href={item.href} data-testid="link-demo">
                    <Button
                      size="sm"
                      variant={isActive ? "default" : "outline"}
                      className={isActive ? "bg-primary text-primary-foreground" : ""}
                    >
                      {item.label}
                    </Button>
                  </Link>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors text-sm font-medium ${
                    isActive
                      ? "bg-secondary text-secondary-foreground"
                      : "hover:bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                  data-testid={`link-${item.label.toLowerCase()}`}
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  <span className="hidden sm:inline-block">{item.label}</span>
                  {item.badge ? (
                    <span className="bg-primary text-primary-foreground text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center" data-testid="badge-unread">
                      {item.badge > 99 ? "99+" : item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => signOut({ redirectUrl: "/" })}
              className="text-muted-foreground hover:text-foreground"
              data-testid="button-signout"
            >
              <LogOut className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline-block">Logout</span>
            </Button>
          </nav>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}
