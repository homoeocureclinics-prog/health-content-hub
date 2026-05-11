import { useState, useRef, useEffect } from "react";
import { ExternalLink, Globe, MapPin, X, TrendingUp, AlertTriangle, BookOpen, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface NewsItem {
  id: number;
  title: string;
  summary: string;
  source: string;
  date: string;
  region: "India" | "Global";
  category: "Alert" | "Research" | "Policy" | "Achievement";
  url?: string;
  tag: string;
}

const NEWS_ITEMS: NewsItem[] = [
  {
    id: 1,
    title: "AIIMS Delhi Reports 34% Reduction in Type-2 Diabetes With Lifestyle Intervention",
    summary: "A landmark 3-year AIIMS study across 12 Indian cities found structured lifestyle counselling reduced T2DM onset by 34% in high-risk adults, recommending national scale-up through PHCs.",
    source: "Indian Journal of Medical Research",
    date: "May 9, 2026",
    region: "India",
    category: "Research",
    tag: "Diabetes",
  },
  {
    id: 2,
    title: "WHO Issues Global Advisory on H5N1 Clade 2.3.4.4b Spread Across Poultry Farms",
    summary: "The World Health Organization has raised a level-2 alert following detection of H5N1 in poultry across 14 countries. Human-to-human transmission remains unconfirmed but surveillance is intensified.",
    source: "WHO Disease Outbreak News",
    date: "May 8, 2026",
    region: "Global",
    category: "Alert",
    tag: "Avian Flu",
  },
  {
    id: 3,
    title: "Ayushman Bharat PM-JAY Crosses 80 Million Beneficiaries — Centre Expands Coverage",
    summary: "India's flagship health insurance scheme now covers 80M+ families. The Union Cabinet approved addition of 15 new procedure categories including cardiac surgery and oncology protocols.",
    source: "Ministry of Health & Family Welfare",
    date: "May 7, 2026",
    region: "India",
    category: "Policy",
    tag: "Health Policy",
  },
  {
    id: 4,
    title: "GLP-1 Receptor Agonists Reduce Cardiovascular Events by 20% — Major Meta-Analysis",
    summary: "A NEJM meta-analysis of 11 RCTs (n=91,000) confirms GLP-1 drugs (semaglutide, tirzepatide) reduce MACE by 20% independently of weight loss, reshaping cardio-metabolic guidelines globally.",
    source: "New England Journal of Medicine",
    date: "May 7, 2026",
    region: "Global",
    category: "Research",
    tag: "Cardiology",
  },
  {
    id: 5,
    title: "India's AMR Action Plan: ICMR Mandates Antibiotic Stewardship in 500 Hospitals",
    summary: "ICMR has made antibiotic stewardship programs mandatory in all tertiary public hospitals effective June 2026, amid rising carbapenem-resistant Klebsiella cases in ICUs across major cities.",
    source: "ICMR Bulletin",
    date: "May 6, 2026",
    region: "India",
    category: "Policy",
    tag: "AMR",
  },
  {
    id: 6,
    title: "WHO World Mental Health Report: 1 in 8 Globally Lives With Mental Disorder",
    summary: "The WHO 2026 Global Mental Health Report calls for tripling mental health investment. Low-income countries spend less than $2 per capita annually; India's mental health gap remains 80%+ in rural areas.",
    source: "World Health Organization",
    date: "May 5, 2026",
    region: "Global",
    category: "Research",
    tag: "Mental Health",
  },
  {
    id: 7,
    title: "Dengue Early Warning: IMD & NVBDCP Predict Severe Season in South India This Monsoon",
    summary: "IMD's climate modelling combined with NVBDCP surveillance data signals a severe dengue season across Andhra Pradesh, Tamil Nadu, and Karnataka, with aedes mosquito density 40% above 2025 baseline.",
    source: "National Vector Borne Disease Control Programme",
    date: "May 5, 2026",
    region: "India",
    category: "Alert",
    tag: "Dengue",
  },
  {
    id: 8,
    title: "India Achieves TB Elimination Milestone: Incidence Falls Below 100/Lakh in 6 States",
    summary: "Six Indian states — Kerala, Goa, Himachal Pradesh, Uttarakhand, Sikkim, and Puducherry — have achieved the END TB Strategy target of <100 cases per lakh population, 4 years ahead of schedule.",
    source: "Central TB Division, MoHFW",
    date: "May 4, 2026",
    region: "India",
    category: "Achievement",
    tag: "Tuberculosis",
  },
  {
    id: 9,
    title: "AI Pathology Model Outperforms Radiologists in Breast Cancer Detection — Stanford Study",
    summary: "Stanford's CONCH model, trained on 1.17M pathology slides, achieved 94.3% AUC in breast cancer detection vs 89.1% average radiologist performance, with FDA breakthrough device designation granted.",
    source: "Nature Medicine",
    date: "May 3, 2026",
    region: "Global",
    category: "Research",
    tag: "AI in Medicine",
  },
  {
    id: 10,
    title: "National Nutrition Mission: India's Stunting Rate Falls to 29% — NFHS-6 Data",
    summary: "NFHS-6 preliminary data shows child stunting rates dropped from 35.5% (2021) to 29% (2026), attributing gains to POSHAN 2.0 interventions, improved sanitation, and antenatal care coverage expansion.",
    source: "Ministry of Women & Child Development",
    date: "May 2, 2026",
    region: "India",
    category: "Achievement",
    tag: "Nutrition",
  },
  {
    id: 11,
    title: "Climate Change Amplifies Cholera Risk: Warmer Seas Drive 3× Surge in Coastal Outbreaks",
    summary: "A Lancet Planetary Health study links rising sea surface temperatures to a 3-fold increase in cholera outbreaks in coastal populations, with India's Odisha and West Bengal flagged as high-risk zones.",
    source: "The Lancet Planetary Health",
    date: "May 1, 2026",
    region: "Global",
    category: "Alert",
    tag: "Climate & Health",
  },
  {
    id: 12,
    title: "India to Launch Universal Health Coverage Portal Integrating ABHA, Ayushman & eSanjeevani",
    summary: "The National Health Authority announced a unified UHC portal merging ABHA digital health IDs, Ayushman Bharat claims, and eSanjeevani telemedicine — targeting 200M active users by 2027.",
    source: "National Health Authority",
    date: "Apr 30, 2026",
    region: "India",
    category: "Policy",
    tag: "Digital Health",
  },
  {
    id: 13,
    title: "Mpox Clade Ib: WHO Reports Declining Trend in DRC but Vigilance Urged in Neighbouring Nations",
    summary: "After 18 months of clade Ib mpox outbreak in DRC, WHO reports a 28% decline in weekly case counts following ring vaccination with LC16m8 vaccine, but urges border surveillance in Rwanda and Uganda.",
    source: "WHO AFRO Regional Office",
    date: "Apr 29, 2026",
    region: "Global",
    category: "Alert",
    tag: "Mpox",
  },
  {
    id: 14,
    title: "ICMR-NIN Releases Revised Dietary Guidelines for Indians — First Update Since 2010",
    summary: "The first update in 16 years revises protein RDA for Indians upward to 0.83g/kg/day, introduces plant-forward eating patterns, and sets new sugar limits at 5% of total energy for all age groups.",
    source: "ICMR National Institute of Nutrition",
    date: "Apr 28, 2026",
    region: "India",
    category: "Research",
    tag: "Nutrition",
  },
  {
    id: 15,
    title: "Global Antibiotic Pipeline: Only 12 New Antibiotics in Phase III Trials — WHO Warns",
    summary: "WHO's 2026 antibacterial pipeline report highlights a dangerously thin antibiotic discovery pipeline with only 12 candidates in Phase III globally, none targeting WHO critical-priority pathogens effectively.",
    source: "WHO Global Antimicrobial Resistance & Use Surveillance",
    date: "Apr 27, 2026",
    region: "Global",
    category: "Alert",
    tag: "AMR",
  },
];

const CATEGORY_STYLES: Record<NewsItem["category"], { icon: React.ReactNode; color: string }> = {
  Alert: { icon: <AlertTriangle className="w-3 h-3" />, color: "bg-red-100 text-red-700 border-red-200" },
  Research: { icon: <BookOpen className="w-3 h-3" />, color: "bg-blue-100 text-blue-700 border-blue-200" },
  Policy: { icon: <Shield className="w-3 h-3" />, color: "bg-purple-100 text-purple-700 border-purple-200" },
  Achievement: { icon: <TrendingUp className="w-3 h-3" />, color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
};

function NewsCard({ item, onClick, isActive }: { item: NewsItem; onClick: () => void; isActive: boolean }) {
  const cat = CATEGORY_STYLES[item.category];
  return (
    <button
      onClick={onClick}
      className={`group relative flex-shrink-0 w-72 text-left rounded-xl border bg-card shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden cursor-pointer ${
        isActive ? "ring-2 ring-primary shadow-md" : "hover:ring-1 hover:ring-primary/30"
      }`}
    >
      <div className={`absolute top-0 left-0 right-0 h-0.5 ${
        item.region === "India" ? "bg-gradient-to-r from-orange-500 via-white to-green-600" : "bg-gradient-to-r from-blue-500 via-sky-400 to-cyan-400"
      }`} />
      <div className="p-4 pt-5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${cat.color}`}>
            {cat.icon} {item.category}
          </span>
          <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${
            item.region === "India" ? "bg-orange-50 text-orange-700" : "bg-sky-50 text-sky-700"
          }`}>
            {item.region === "India" ? <MapPin className="w-2.5 h-2.5" /> : <Globe className="w-2.5 h-2.5" />}
            {item.region}
          </span>
        </div>
        <h3 className="text-sm font-semibold text-foreground leading-snug mb-2 line-clamp-3 group-hover:text-primary transition-colors">
          {item.title}
        </h3>
        <div className="flex items-center justify-between mt-3">
          <span className="text-[10px] text-muted-foreground truncate max-w-[140px]">{item.source}</span>
          <span className="text-[10px] text-muted-foreground shrink-0">{item.date}</span>
        </div>
      </div>
    </button>
  );
}

function NewsDetailPanel({ item, onClose }: { item: NewsItem; onClose: () => void }) {
  const cat = CATEGORY_STYLES[item.category];
  return (
    <div className="relative bg-card border rounded-xl shadow-lg p-5 animate-in slide-in-from-top-2 duration-200">
      <button
        onClick={onClose}
        className="absolute top-3 right-3 p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border ${cat.color}`}>
          {cat.icon} {item.category}
        </span>
        <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${
          item.region === "India" ? "bg-orange-50 text-orange-700" : "bg-sky-50 text-sky-700"
        }`}>
          {item.region === "India" ? <MapPin className="w-3 h-3" /> : <Globe className="w-3 h-3" />}
          {item.region}
        </span>
        <Badge variant="outline" className="text-xs">{item.tag}</Badge>
      </div>
      <h2 className="text-base font-bold text-foreground leading-snug mb-3">{item.title}</h2>
      <p className="text-sm text-muted-foreground leading-relaxed mb-4">{item.summary}</p>
      <div className="flex items-center justify-between border-t pt-3">
        <div>
          <p className="text-xs font-medium text-foreground">{item.source}</p>
          <p className="text-[11px] text-muted-foreground">{item.date}</p>
        </div>
        {item.url && (
          <Button variant="outline" size="sm" className="gap-1.5 text-xs" asChild>
            <a href={item.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="w-3 h-3" /> Read More
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}

export default function NewsTickerFeed() {
  const [activeItem, setActiveItem] = useState<NewsItem | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<number>(0);
  const posRef = useRef(0);

  // Duplicate the list so there's always content to scroll into
  const DOUBLED = [...NEWS_ITEMS, ...NEWS_ITEMS];

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    let lastTime = 0;
    const SPEED = 0.4; // px per ms

    function step(ts: number) {
      if (!el) return;
      if (!isPaused) {
        const delta = lastTime ? (ts - lastTime) * SPEED : 0;
        posRef.current += delta;
        // Reset once we've scrolled through the first half
        const halfWidth = el.scrollWidth / 2;
        if (posRef.current >= halfWidth) posRef.current -= halfWidth;
        el.scrollLeft = posRef.current;
      }
      lastTime = ts;
      animRef.current = requestAnimationFrame(step);
    }

    animRef.current = requestAnimationFrame(step);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [isPaused]);

  const handleCardClick = (item: NewsItem) => {
    if (activeItem?.id === item.id) {
      setActiveItem(null);
      setIsPaused(false);
    } else {
      setActiveItem(item);
      setIsPaused(true);
    }
  };

  return (
    <div className="w-full">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 sm:px-6 mb-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
            </span>
            <span className="text-xs font-bold uppercase tracking-widest text-foreground">Live Healthcare Updates</span>
          </span>
          <span className="text-xs text-muted-foreground">· India & Global</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-muted-foreground">{isPaused ? "Paused" : "Auto-scrolling"}</span>
          <button
            onClick={() => setIsPaused(p => !p)}
            className="text-[10px] font-medium px-2 py-0.5 rounded border border-border hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
          >
            {isPaused ? "Resume" : "Pause"}
          </button>
        </div>
      </div>

      {/* Scrolling cards track */}
      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-hidden px-4 sm:px-6 pb-2"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        onMouseEnter={() => !activeItem && setIsPaused(true)}
        onMouseLeave={() => !activeItem && setIsPaused(false)}
      >
        {DOUBLED.map((item, i) => (
          <NewsCard
            key={`${item.id}-${i}`}
            item={item}
            onClick={() => handleCardClick(item)}
            isActive={activeItem?.id === item.id}
          />
        ))}
      </div>

      {/* Detail panel */}
      {activeItem && (
        <div className="mt-4 px-4 sm:px-6">
          <NewsDetailPanel item={activeItem} onClose={() => { setActiveItem(null); setIsPaused(false); }} />
        </div>
      )}
    </div>
  );
}
