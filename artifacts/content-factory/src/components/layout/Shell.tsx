import React from "react";
import { Link, useLocation } from "wouter";
import { useGetContentStats, getGetContentStatsQueryKey } from "@workspace/api-client-react";
import { useUser, useClerk, Show } from "@clerk/react";
import { Activity, Clock, FileText, Share2, Menu, LogOut, ChevronDown, User } from "lucide-react";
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

interface StatProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
}

function Stat({ label, value, icon }: StatProps) {
  return (
    <div className="flex items-center gap-3 bg-white/50 px-4 py-2 rounded-md border border-white/20">
      <div className="text-primary/70">{icon}</div>
      <div>
        <div className="text-[10px] font-semibold tracking-wider uppercase text-muted-foreground">{label}</div>
        <div className="font-mono text-sm font-semibold text-foreground">{value}</div>
      </div>
    </div>
  );
}

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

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
          Login with Google
        </Button>
      </Link>
    );
  }

  const displayName = profile?.fullName || user?.fullName || user?.primaryEmailAddress?.emailAddress || "User";
  const initials = displayName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2.5 rounded-lg border border-border/60 bg-card px-3 py-1.5 text-sm font-medium hover:bg-muted/50 transition-colors focus:outline-none">
          <Avatar className="w-7 h-7">
            <AvatarImage src={user?.imageUrl} alt={displayName} />
            <AvatarFallback className="text-xs bg-primary text-primary-foreground font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="max-w-[120px] truncate text-foreground">{displayName}</span>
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

  const navItems = [
    { href: "/", label: "Dashboard" },
    { href: "/history", label: "History" },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <header className="sticky top-0 z-40 w-full border-b bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 gap-4">
          <div className="flex items-center gap-6 min-w-0">
            <Link href="/" className="flex items-center gap-2 group shrink-0">
              <div className="bg-primary text-primary-foreground p-1.5 rounded-md group-hover:bg-primary/90 transition-colors">
                <Activity className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg tracking-tight">ContentFactory</span>
            </Link>
            
            <nav className="hidden md:flex items-center gap-1 ml-4">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                    location === item.href
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Stats — hidden on smaller screens */}
          <div className="hidden xl:flex items-center gap-3 flex-1 justify-center">
            <Stat 
              label="Total Generated" 
              value={stats?.totalBundles ?? "-"} 
              icon={<FileText className="w-4 h-4" />} 
            />
            <Stat 
              label="Topics This Week" 
              value={stats?.topicsThisWeek ?? "-"} 
              icon={<Clock className="w-4 h-4" />} 
            />
            <Stat 
              label="Avg Hashtags" 
              value={stats?.avgHashtags ?? "-"} 
              icon={<Share2 className="w-4 h-4" />} 
            />
          </div>

          {/* Right side: user menu + mobile burger */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:block">
              <UserMenu />
            </div>

            <div className="md:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="w-5 h-5" />
                    <span className="sr-only">Toggle Menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[280px] sm:w-[350px]">
                  <nav className="flex flex-col gap-4 mt-8">
                    {navItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                          location === item.href
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        }`}
                      >
                        {item.label}
                      </Link>
                    ))}
                    <div className="mt-4 border-t pt-4">
                      <UserMenu />
                    </div>
                    <div className="mt-4 space-y-4 border-t pt-4">
                      <Stat 
                        label="Total Generated" 
                        value={stats?.totalBundles ?? "-"} 
                        icon={<FileText className="w-4 h-4" />} 
                      />
                      <Stat 
                        label="Topics This Week" 
                        value={stats?.topicsThisWeek ?? "-"} 
                        icon={<Clock className="w-4 h-4" />} 
                      />
                    </div>
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
