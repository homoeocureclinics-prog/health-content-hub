import React, { useEffect, useState } from "react";
import { CheckCircle2, Plus } from "lucide-react";

interface Platform {
  id: string;
  name: string;
  color: string;
  hoverColor: string;
  ringColor: string;
  textColor: string;
  icon: React.ReactNode;
}

function FacebookIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M24 12.073C24 5.404 18.627 0 12 0S0 5.404 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047v-2.66c0-3.025 1.791-4.697 4.533-4.697 1.313 0 2.686.236 2.686.236v2.971h-1.513c-1.491 0-1.956.93-1.956 1.885v2.265h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" fill="#1877F2"/>
    </svg>
  );
}

function InstagramIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F58529"/>
          <stop offset="50%" stopColor="#DD2A7B"/>
          <stop offset="100%" stopColor="#8134AF"/>
        </linearGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill="url(#ig-grad)"/>
      <circle cx="12" cy="12" r="4" stroke="white" strokeWidth="1.8" fill="none"/>
      <circle cx="17.5" cy="6.5" r="1.2" fill="white"/>
    </svg>
  );
}

function LinkedInIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="24" rx="4" fill="#0A66C2"/>
      <path d="M7.5 10H5.5V18H7.5V10Z" fill="white"/>
      <circle cx="6.5" cy="7.5" r="1.2" fill="white"/>
      <path d="M18.5 13.5C18.5 11.567 17.157 10 15 10C13.843 10 13 10.6 12.5 11.2V10H10.5V18H12.5V14C12.5 12.895 13.395 12 14.5 12C15.605 12 16.5 12.895 16.5 14V18H18.5V13.5Z" fill="white"/>
    </svg>
  );
}

function YouTubeIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" fill="#FF0000"/>
    </svg>
  );
}

const PLATFORMS: Platform[] = [
  {
    id: "facebook",
    name: "Facebook",
    color: "bg-blue-50",
    hoverColor: "hover:bg-blue-100",
    ringColor: "ring-blue-400",
    textColor: "text-blue-700",
    icon: <FacebookIcon size={32} />,
  },
  {
    id: "instagram",
    name: "Instagram",
    color: "bg-pink-50",
    hoverColor: "hover:bg-pink-100",
    ringColor: "ring-pink-400",
    textColor: "text-pink-700",
    icon: <InstagramIcon size={32} />,
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    color: "bg-sky-50",
    hoverColor: "hover:bg-sky-100",
    ringColor: "ring-sky-500",
    textColor: "text-sky-700",
    icon: <LinkedInIcon size={32} />,
  },
  {
    id: "youtube",
    name: "YouTube",
    color: "bg-red-50",
    hoverColor: "hover:bg-red-100",
    ringColor: "ring-red-400",
    textColor: "text-red-700",
    icon: <YouTubeIcon size={32} />,
  },
];

export default function SocialConnectPanel() {
  const [connected, setConnected] = useState<Set<string>>(new Set());
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSpotlightIndex(i => (i + 1) % PLATFORMS.length);
    }, 1400);
    return () => clearInterval(timer);
  }, []);

  const toggle = (id: string) => {
    setConnected(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const connectedCount = connected.size;

  return (
    <div className="px-4 sm:px-6 py-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <p className="text-sm font-medium text-foreground">
            Link your clinic's social accounts to enable one-click publishing.
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {connectedCount === 0
              ? "No accounts connected yet"
              : `${connectedCount} of ${PLATFORMS.length} account${connectedCount > 1 ? "s" : ""} connected`}
          </p>
        </div>
        {connectedCount > 0 && (
          <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-full px-3 py-1 text-xs font-semibold shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {connectedCount} Connected
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {PLATFORMS.map((platform, idx) => {
          const isSpotlit = spotlightIndex === idx;
          const isConnected = connected.has(platform.id);

          return (
            <button
              key={platform.id}
              onClick={() => toggle(platform.id)}
              className={[
                "relative flex flex-col items-center gap-3 rounded-xl border-2 px-4 py-5 transition-all duration-300 group cursor-pointer",
                isConnected
                  ? `border-emerald-400 bg-emerald-50`
                  : isSpotlit
                  ? `${platform.color} border-current ${platform.ringColor} ring-2 ring-offset-1 scale-105 shadow-md`
                  : `border-border bg-background hover:${platform.color} hover:border-muted-foreground`,
              ].join(" ")}
              style={
                isSpotlit && !isConnected
                  ? { borderColor: "currentColor" }
                  : undefined
              }
            >
              {/* Connected checkmark */}
              {isConnected && (
                <span className="absolute top-2 right-2 w-4 h-4 text-emerald-500">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
              )}

              {/* Icon with pulse ring when spotlit */}
              <span className="relative">
                {isSpotlit && !isConnected && (
                  <span className="absolute inset-0 rounded-full animate-ping opacity-30 bg-current" />
                )}
                {platform.icon}
              </span>

              <span className={[
                "text-xs font-semibold",
                isConnected ? "text-emerald-700" : isSpotlit ? platform.textColor : "text-muted-foreground group-hover:text-foreground",
              ].join(" ")}>
                {platform.name}
              </span>

              <span className={[
                "flex items-center gap-1 text-[10px] font-medium rounded-full px-2 py-0.5 border transition-colors",
                isConnected
                  ? "bg-emerald-100 border-emerald-300 text-emerald-700"
                  : "bg-muted border-border text-muted-foreground group-hover:border-foreground/30",
              ].join(" ")}>
                {isConnected ? (
                  <>
                    <CheckCircle2 className="w-3 h-3" /> Connected
                  </>
                ) : (
                  <>
                    <Plus className="w-3 h-3" /> Connect
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
