import { useState } from "react";
import { ChevronLeft, ChevronRight, FileText, Calendar as CalendarIcon, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useListContentHistory } from "@workspace/api-client-react";
import { useLocation } from "wouter";

const WHO_DAYS: Record<string, string> = {
  "2026-05-17": "World Hypertension Day",
  "2026-05-31": "World No-Tobacco Day",
  "2026-05-23": "Buddha Purnima",
  "2026-06-01": "World Milk Day",
  "2026-06-05": "World Environment Day",
  "2026-06-14": "World Blood Donor Day",
  "2026-07-11": "World Population Day",
  "2026-07-28": "World Hepatitis Day",
  "2026-08-15": "Independence Day",
  "2026-09-10": "World Suicide Prevention Day",
  "2026-09-21": "World Alzheimer's Day",
  "2026-09-29": "World Heart Day",
  "2026-10-02": "Gandhi Jayanti",
  "2026-10-10": "World Mental Health Day",
  "2026-11-14": "World Diabetes Day",
  "2026-12-01": "World AIDS Day",
  "2026-12-25": "Christmas Day",
};

function toISO(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export default function CalendarPage() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [, setLocation] = useLocation();

  const { data: history } = useListContentHistory({ query: { queryKey: ["content-history"] } });

  // Build map: date → bundle
  const bundleByDate: Record<string, { id: number; topic: string }[]> = {};
  (history || []).forEach(b => {
    const d = b.createdAt ? new Date(b.createdAt).toISOString().slice(0, 10) : null;
    if (d) {
      if (!bundleByDate[d]) bundleByDate[d] = [];
      bundleByDate[d].push({ id: b.id, topic: b.topic });
    }
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayISO = today.toISOString().slice(0, 10);

  const prevMonth = () => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); };

  const monthName = new Date(year, month, 1).toLocaleString("en-IN", { month: "long", year: "numeric" });
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const cells: (number | null)[] = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7 !== 0) cells.push(null);

  const scheduled = history?.filter(b => b.createdAt) || [];

  return (
    <div className="container max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">Content Calendar</h1>
          <p className="text-sm text-muted-foreground">Track your generated content bundles alongside health events and awareness days.</p>
        </div>
        <Button size="sm" className="gap-2" onClick={() => setLocation("/")}>
          <Plus className="w-4 h-4" /> New Bundle
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar grid */}
        <Card className="lg:col-span-2 border-border/60 shadow-sm">
          <CardHeader className="pb-3 pt-4 px-5 flex flex-row items-center justify-between">
            <button onClick={prevMonth} className="p-1.5 rounded-md hover:bg-muted transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <CardTitle className="text-base font-semibold">{monthName}</CardTitle>
            <button onClick={nextMonth} className="p-1.5 rounded-md hover:bg-muted transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            {/* Day headers */}
            <div className="grid grid-cols-7 mb-1">
              {weekDays.map(d => (
                <div key={d} className="text-center text-[11px] font-semibold text-muted-foreground py-1">{d}</div>
              ))}
            </div>
            {/* Day cells */}
            <div className="grid grid-cols-7 gap-0.5">
              {cells.map((day, i) => {
                if (!day) return <div key={`empty-${i}`} className="aspect-square" />;
                const iso = toISO(year, month, day);
                const bundles = bundleByDate[iso] || [];
                const whoDay = WHO_DAYS[iso];
                const isToday = iso === todayISO;
                return (
                  <div
                    key={iso}
                    className={`relative aspect-square rounded-lg p-1 flex flex-col items-center text-xs transition-colors
                      ${isToday ? "bg-primary text-primary-foreground font-bold" : "hover:bg-muted"}
                      ${whoDay ? "ring-1 ring-blue-300" : ""}
                    `}
                  >
                    <span className={`text-xs font-medium ${isToday ? "text-primary-foreground" : "text-foreground"}`}>{day}</span>
                    {bundles.length > 0 && (
                      <span className={`mt-0.5 w-1.5 h-1.5 rounded-full ${isToday ? "bg-primary-foreground" : "bg-primary"}`} />
                    )}
                    {whoDay && !isToday && (
                      <span className="mt-0.5 w-1.5 h-1.5 rounded-full bg-blue-400" />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 mt-4 pt-3 border-t border-border/40">
              <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span className="w-2 h-2 rounded-full bg-primary inline-block" /> Generated Bundle
              </span>
              <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span className="w-2 h-2 rounded-full bg-blue-400 inline-block" /> Health Day
              </span>
              <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span className="inline-block w-3 h-3 rounded border border-blue-300" /> WHO/Holiday
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Side panel */}
        <div className="space-y-4">
          {/* Health events this month */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-blue-500" /> Health Days This Month
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2">
              {Object.entries(WHO_DAYS).filter(([k]) => {
                const d = new Date(k + "T00:00:00");
                return d.getFullYear() === year && d.getMonth() === month;
              }).map(([k, v]) => (
                <div key={k} className="flex items-start gap-2 text-xs">
                  <span className="shrink-0 font-mono text-muted-foreground">
                    {new Date(k + "T00:00:00").getDate()} {new Date(k + "T00:00:00").toLocaleString("en-IN", { month: "short" })}
                  </span>
                  <span className="text-foreground">{v}</span>
                </div>
              ))}
              {Object.entries(WHO_DAYS).filter(([k]) => {
                const d = new Date(k + "T00:00:00");
                return d.getFullYear() === year && d.getMonth() === month;
              }).length === 0 && (
                <p className="text-xs text-muted-foreground">No tracked events this month.</p>
              )}
            </CardContent>
          </Card>

          {/* Recent bundles */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" /> Recent Bundles
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2 max-h-48 overflow-y-auto">
              {(scheduled.slice(0, 10)).map(b => (
                <div key={b.id} className="flex items-start gap-2 text-xs cursor-pointer hover:text-primary transition-colors"
                  onClick={() => setLocation(`/bundle/${b.id}`)}>
                  <span className="shrink-0 font-mono text-muted-foreground">
                    {b.createdAt ? new Date(b.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—"}
                  </span>
                  <span className="truncate">{b.topic}</span>
                </div>
              ))}
              {scheduled.length === 0 && (
                <p className="text-xs text-muted-foreground">No bundles generated yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
