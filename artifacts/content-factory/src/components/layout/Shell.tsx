import React from "react";
import { Link, useLocation } from "wouter";
import { useGetContentStats, getGetContentStatsQueryKey } from "@workspace/api-client-react";
import { Activity, Clock, FileText, Share2, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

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
        <div className="container max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 group">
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

          <div className="hidden lg:flex items-center gap-3">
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

          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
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
                  <div className="mt-8 space-y-4 border-t pt-8">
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
      </header>

      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
