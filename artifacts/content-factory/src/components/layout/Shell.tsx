import React from "react";
import { Link, useLocation } from "wouter";
import { useGetContentStats, getGetContentStatsQueryKey } from "@workspace/api-client-react";
import { useUser, useClerk } from "@clerk/react";
import {
  Activity, LayoutDashboard, CalendarDays, Bell, Calendar,
  Menu, LogOut, ChevronDown, User, FileText, Clock, Share2
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useQuery } from "@tanstack/react-query";
import { getProfile } from "@workspace/api-client-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/events", label: "Events", icon: CalendarDays },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/notifications", label: "Notifications", icon: Bell },
];

function UserMenu() {
  const { user, isSignedIn } = useUser();
  const { signOut } = useClerk();
  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: () => getProfile(),
    enabled: !!isSignedIn,
    retry: false,
  });

  if (!isSignedIn) {
    return (
      <Link href="/sign-in">
        <Button size="sm" className="gap-2 font-medium">
          <User className="w-4 h-4" />
          Login
        </Button>
      </Link>
    );
  }

  const displayName = profile?.fullName || user?.fullName || user?.primaryEmailAddress?.emailAddress || "User";
  const initials = displayName.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2.5 rounded-lg border border-border/60 bg-card px-3 py-1.5 text-sm font-medium hover:bg-muted/50 transition-colors focus:outline-none">
          <Avatar className="w-7 h-7">
            <AvatarImage src={user?.imageUrl} alt={displayName} />
            <AvatarFallback className="text-xs bg-primary text-primary-foreground font-semibold">{initials}</AvatarFallback>
          </Avatar>
          <span className="max-w-[120px] truncate text-foreground hidden sm:block">{displayName}</span>
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <div className="px-3 py-2.5">
          <p className="text-sm font-semibold text-foreground truncate">{displayName}</p>
          {profile?.organisationName && (
            <p className="text-xs text-muted-foreground mt-0.5 truncate">{profile.organisationName}</p>
          )}
          {user?.primaryEmailAddress && (
            <p className="text-xs text-muted-foreground/70 truncate">{user.primaryEmailAddress.emailAddress}</p>
          )}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-destructive focus:text-destructive focus:bg-destructive/10 gap-2 cursor-pointer"
          onClick={() => signOut({ redirectUrl: `${basePath}/` })}
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function Shell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: stats } = useGetContentStats({ query: { queryKey: getGetContentStatsQueryKey() } });

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      {/* ── Top bar: brand + stats + user ── */}
      <div className="w-full border-b bg-card/90 backdrop-blur supports-[backdrop-filter]:bg-card/70">
        <div className="container max-w-7xl mx-auto flex h-14 items-center justify-between px-4 sm:px-6 gap-4">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2 group shrink-0">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-md group-hover:bg-primary/90 transition-colors">
              <Activity className="w-4 h-4" />
            </div>
            <span className="font-bold text-base tracking-tight">ContentFactory</span>
          </Link>

          {/* Stats — centre, hidden below xl */}
          <div className="hidden xl:flex items-center gap-3 flex-1 justify-center">
            {[
              { label: "Total Generated", value: stats?.totalBundles ?? "—", icon: FileText },
              { label: "Topics This Week", value: stats?.topicsThisWeek ?? "—", icon: Clock },
              { label: "Avg Hashtags", value: stats?.avgHashtags ?? "—", icon: Share2 },
            ].map(s => (
              <div key={s.label} className="flex items-center gap-2.5 bg-muted/50 px-3 py-1.5 rounded-md">
                <s.icon className="w-3.5 h-3.5 text-primary/60" />
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{s.label}</div>
                  <div className="font-mono text-xs font-bold text-foreground">{s.value}</div>
                </div>
              </div>
            ))}
          </div>

          {/* User menu */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:block"><UserMenu /></div>

            {/* Mobile burger */}
            <div className="md:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="w-5 h-5" />
                    <span className="sr-only">Menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[280px]">
                  <nav className="flex flex-col gap-1 mt-8">
                    {NAV_ITEMS.map(item => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-md transition-colors ${
                          location === item.href
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        }`}
                      >
                        <item.icon className="w-4 h-4" />
                        {item.label}
                      </Link>
                    ))}
                    <div className="mt-4 pt-4 border-t"><UserMenu /></div>
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tab nav bar ── */}
      <div className="sticky top-0 z-40 w-full border-b bg-card shadow-sm">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6">
          <nav className="flex items-center gap-0 overflow-x-auto">
            {NAV_ITEMS.map(item => {
              const active = item.href === "/"
                ? location === "/"
                : location.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px ${
                    active
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
