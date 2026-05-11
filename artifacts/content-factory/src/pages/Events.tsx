import { useState } from "react";
import { Calendar, Globe, MapPin, ChevronDown, ChevronUp, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface EventItem {
  date: string;
  name: string;
  type: "WHO" | "Holiday";
  region: "India" | "Global";
  description: string;
  hashtags?: string[];
  isUpcoming?: boolean;
}

const today = new Date("2026-05-10");

function daysUntil(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
  return diff;
}

const EVENTS: EventItem[] = [
  // WHO Designated Days 2026
  { date: "2026-05-15", name: "International Day of Families", type: "WHO", region: "Global", description: "Promoting family health and wellbeing as a cornerstone of community healthcare.", hashtags: ["#FamilyHealth", "#WHODay", "#HealthForAll"] },
  { date: "2026-05-17", name: "World Hypertension Day", type: "WHO", region: "Global", description: "Raising awareness about hypertension — a leading cause of stroke, heart attack, and kidney disease affecting 1.3B globally.", hashtags: ["#WorldHypertensionDay", "#BloodPressure", "#HeartHealth"] },
  { date: "2026-05-20", name: "World Bee Day", type: "WHO", region: "Global", description: "Celebrating pollinators and their role in food security and nutrition.", hashtags: ["#WorldBeeDay", "#FoodSecurity"] },
  { date: "2026-05-25", name: "Africa Day", type: "WHO", region: "Global", description: "Focus on African health equity and disease burden in low-resource settings.", hashtags: ["#AfricaDay", "#HealthEquity"] },
  { date: "2026-05-31", name: "World No-Tobacco Day", type: "WHO", region: "Global", description: "WHO campaigns globally to reduce tobacco use — responsible for 8 million deaths annually.", hashtags: ["#WorldNoTobaccoDay", "#TobaccoFreeWorld", "#QuitSmoking"] },
  { date: "2026-06-01", name: "World Milk Day", type: "WHO", region: "Global", description: "Promoting dairy nutrition and its contribution to balanced diet and bone health.", hashtags: ["#WorldMilkDay", "#Nutrition"] },
  { date: "2026-06-05", name: "World Environment Day", type: "WHO", region: "Global", description: "Connecting environmental health to human health — climate change, air pollution, and disease.", hashtags: ["#WorldEnvironmentDay", "#EnvironmentHealth"] },
  { date: "2026-06-14", name: "World Blood Donor Day", type: "WHO", region: "Global", description: "Thanking voluntary blood donors and highlighting the need for safe blood supply worldwide.", hashtags: ["#WorldBloodDonorDay", "#GiveBlood", "#SaveLives"] },
  { date: "2026-06-21", name: "World Day of Music / Yoga Day", type: "WHO", region: "Global", description: "International Day of Yoga promotes physical and mental wellbeing through ancient practice.", hashtags: ["#YogaDay", "#MentalHealth", "#Wellness"] },
  { date: "2026-07-11", name: "World Population Day", type: "WHO", region: "Global", description: "Addressing population health, reproductive rights, and universal healthcare access.", hashtags: ["#WorldPopulationDay", "#ReproductiveHealth"] },
  { date: "2026-07-28", name: "World Hepatitis Day", type: "WHO", region: "Global", description: "WHO theme: 'Hepatitis Can't Wait' — pushing for elimination by 2030. India has the world's 2nd largest HBV burden.", hashtags: ["#WorldHepatitisDay", "#HepatitisCannotWait", "#HepB", "#HepC"] },
  { date: "2026-08-12", name: "International Youth Day", type: "WHO", region: "Global", description: "Youth mental health, substance abuse, and adolescent healthcare in the spotlight.", hashtags: ["#YouthHealth", "#MentalHealthMatters"] },
  { date: "2026-09-10", name: "World Suicide Prevention Day", type: "WHO", region: "Global", description: "IASP/WHO awareness day — 800,000 lives lost to suicide annually; India's youth suicide rates rising.", hashtags: ["#WorldSuicidePreventionDay", "#YouAreNotAlone"] },
  { date: "2026-09-21", name: "World Alzheimer's Day", type: "WHO", region: "Global", description: "Dementia affects 55 million globally — India has 5.3M living with dementia, with awareness still critically low.", hashtags: ["#WorldAlzheimersDay", "#DementiaAwareness"] },
  { date: "2026-09-26", name: "World Contraception Day", type: "WHO", region: "Global", description: "Promoting family planning and access to contraception as a fundamental health right.", hashtags: ["#WorldContraceptionDay", "#FamilyPlanning"] },
  { date: "2026-09-29", name: "World Heart Day", type: "WHO", region: "Global", description: "CVD kills 18.6M annually — India bears 1/5th of the global CVD burden. Early detection saves lives.", hashtags: ["#WorldHeartDay", "#HeartHealth", "#CardioAwareness"] },
  { date: "2026-10-01", name: "International Day of Older Persons", type: "WHO", region: "Global", description: "Addressing geriatric healthcare needs as India's population of 60+ reaches 165 million by 2026.", hashtags: ["#ElderCare", "#HealthyAgeing"] },
  { date: "2026-10-10", name: "World Mental Health Day", type: "WHO", region: "Global", description: "WHO theme 2026: 'Mental health is a human right.' India has 150M+ needing mental healthcare with only 9,000 psychiatrists.", hashtags: ["#WorldMentalHealthDay", "#MentalHealthIsHealth", "#BreakTheStigma"] },
  { date: "2026-10-15", name: "Global Handwashing Day", type: "WHO", region: "Global", description: "Handwashing with soap prevents diarrhoea, respiratory illness, and skin infections — saving 2.4M lives/year.", hashtags: ["#GlobalHandwashingDay", "#HandHygiene"] },
  { date: "2026-10-16", name: "World Food Day", type: "WHO", region: "Global", description: "Focus on food security, nutrition and sustainable agriculture — critical for India's food and health policy.", hashtags: ["#WorldFoodDay", "#FoodSecurity", "#ZeroHunger"] },
  { date: "2026-11-14", name: "World Diabetes Day", type: "WHO", region: "Global", description: "India has 101M diabetics — the world's largest. IDF/WHO focus on access to insulin and prevention.", hashtags: ["#WorldDiabetesDay", "#DiabetesAwareness", "#T2DM"] },
  { date: "2026-11-17", name: "World Prematurity Day", type: "WHO", region: "Global", description: "15 million babies born preterm annually; India accounts for the highest share with 3.5M preterm births.", hashtags: ["#WorldPrematurityDay", "#PrematureBirth"] },
  { date: "2026-12-01", name: "World AIDS Day", type: "WHO", region: "Global", description: "WHO theme 2026: 'Take the Rights Path.' 2.4M people living with HIV in India; 95-95-95 target progress reviewed.", hashtags: ["#WorldAIDSDay", "#EndAIDS", "#UNAIDS"] },
  { date: "2026-12-03", name: "International Day of Persons with Disabilities", type: "WHO", region: "Global", description: "Promoting inclusive health systems and rehabilitation for 26.8M persons with disabilities in India.", hashtags: ["#IDPD", "#InclusiveHealth"] },
  // Indian Gazetted Holidays 2026
  { date: "2026-05-23", name: "Buddha Purnima (Vesak)", type: "Holiday", region: "India", description: "Gazetted public holiday commemorating the birth, enlightenment, and death of Gautama Buddha.", isUpcoming: true },
  { date: "2026-07-06", name: "Muharram (Islamic New Year)", type: "Holiday", region: "India", description: "National gazetted holiday marking the beginning of the Islamic New Year." },
  { date: "2026-08-15", name: "Independence Day", type: "Holiday", region: "India", description: "National holiday celebrating India's independence from British rule in 1947." },
  { date: "2026-08-22", name: "Janmashtami", type: "Holiday", region: "India", description: "Gazetted national holiday celebrating the birth of Lord Krishna." },
  { date: "2026-09-03", name: "Milad-un-Nabi (Prophet's Birthday)", type: "Holiday", region: "India", description: "Gazetted national holiday observing the birth of Prophet Muhammad." },
  { date: "2026-10-02", name: "Gandhi Jayanti", type: "Holiday", region: "India", description: "National holiday honouring Mahatma Gandhi's birth; also International Day of Non-Violence." },
  { date: "2026-10-20", name: "Dussehra (Vijaya Dashami)", type: "Holiday", region: "India", description: "National holiday celebrating the victory of good over evil; Ravana dahan across India." },
  { date: "2026-11-04", name: "Diwali (Deepavali)", type: "Holiday", region: "India", description: "The festival of lights — national gazetted holiday. Key period for community health initiatives." },
  { date: "2026-11-15", name: "Guru Nanak Jayanti", type: "Holiday", region: "India", description: "Gazetted national holiday marking the birth anniversary of Guru Nanak Dev Ji." },
  { date: "2026-12-25", name: "Christmas Day", type: "Holiday", region: "India", description: "National gazetted holiday celebrating the birth of Jesus Christ." },
];

const sorted = [...EVENTS].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

function EventCard({ ev }: { ev: EventItem }) {
  const [expanded, setExpanded] = useState(false);
  const days = daysUntil(ev.date);
  const isPast = days < 0;
  const isToday = days === 0;
  const isSoon = days >= 0 && days <= 14;

  return (
    <Card className={`border transition-all duration-200 ${isPast ? "opacity-55" : ""} ${isSoon && !isPast ? "border-primary/40 bg-primary/5" : "border-border/60"}`}>
      <CardContent className="py-3 px-4">
        <div className="flex items-start gap-3">
          {/* Date badge */}
          <div className={`shrink-0 flex flex-col items-center justify-center w-12 h-12 rounded-lg text-center ${
            ev.type === "WHO" ? "bg-blue-100 text-blue-800" : "bg-orange-100 text-orange-800"
          }`}>
            <span className="text-[10px] font-bold uppercase">
              {new Date(ev.date + "T00:00:00").toLocaleString("en-IN", { month: "short" })}
            </span>
            <span className="text-lg font-bold leading-none">
              {new Date(ev.date + "T00:00:00").getDate()}
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span className={`text-sm font-semibold text-foreground ${isSoon && !isPast ? "text-primary" : ""}`}>
                {ev.name}
              </span>
              {isToday && <Badge className="text-[10px] px-1.5 py-0 h-4 bg-green-500">Today</Badge>}
              {isSoon && !isToday && !isPast && <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 text-primary border-primary/30">In {days}d</Badge>}
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className={`text-[10px] gap-1 ${ev.type === "WHO" ? "border-blue-200 text-blue-700" : "border-orange-200 text-orange-700"}`}>
                {ev.region === "India" ? <MapPin className="w-2.5 h-2.5" /> : <Globe className="w-2.5 h-2.5" />}
                {ev.type === "WHO" ? "WHO Day" : "Gazetted Holiday"} · {ev.region}
              </Badge>
            </div>
          </div>

          <button
            onClick={() => setExpanded(e => !e)}
            className="p-1 rounded hover:bg-muted text-muted-foreground transition-colors shrink-0"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {expanded && (
          <div className="mt-3 pt-3 border-t border-border/40 space-y-2">
            <p className="text-xs text-muted-foreground leading-relaxed">{ev.description}</p>
            {ev.hashtags && (
              <div className="flex flex-wrap gap-1">
                {ev.hashtags.map(h => (
                  <span key={h} className="text-[11px] text-primary font-medium bg-primary/5 px-2 py-0.5 rounded-full">{h}</span>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Events() {
  const [filter, setFilter] = useState<"All" | "WHO" | "Holiday" | "Upcoming">("Upcoming");

  const filtered = sorted.filter(ev => {
    const days = daysUntil(ev.date);
    if (filter === "Upcoming") return days >= 0;
    if (filter === "WHO") return ev.type === "WHO";
    if (filter === "Holiday") return ev.type === "Holiday";
    return true;
  });

  const upcoming = sorted.filter(ev => {
    const d = daysUntil(ev.date);
    return d >= 0 && d <= 30;
  });

  return (
    <div className="container max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground mb-1">Events & Health Days</h1>
        <p className="text-sm text-muted-foreground">WHO Designated Days, Indian Gazetted Holidays, and key medical awareness dates for content planning.</p>
      </div>

      {upcoming.length > 0 && (
        <Card className="mb-6 border-amber-200 bg-amber-50">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-semibold text-amber-800 flex items-center gap-2">
              <Star className="w-4 h-4 fill-amber-500 text-amber-500" /> Coming in the next 30 days
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="flex flex-wrap gap-2">
              {upcoming.map(ev => (
                <span key={ev.date + ev.name} className="inline-flex items-center gap-1.5 text-xs bg-white border border-amber-200 text-amber-800 px-2.5 py-1 rounded-full font-medium">
                  <Calendar className="w-3 h-3" />
                  {new Date(ev.date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" })} — {ev.name}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filter tabs */}
      <div className="flex gap-1 mb-5 p-1 bg-muted rounded-lg w-fit">
        {(["Upcoming", "All", "WHO", "Holiday"] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors ${
              filter === f ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {f}
            <span className="ml-1.5 text-[10px] text-muted-foreground">
              ({f === "Upcoming" ? sorted.filter(e => daysUntil(e.date) >= 0).length : f === "All" ? sorted.length : sorted.filter(e => e.type === (f === "WHO" ? "WHO" : "Holiday")).length})
            </span>
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map(ev => (
          <EventCard key={ev.date + ev.name} ev={ev} />
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">No events match this filter.</div>
        )}
      </div>
    </div>
  );
}
