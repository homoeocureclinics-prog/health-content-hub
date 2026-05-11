import { Bell, Instagram, Linkedin, Facebook, Heart, MessageSquare, Share2, ThumbsUp, TrendingUp, Clock, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const MOCK_NOTIFICATIONS = [
  {
    id: 1,
    platform: "instagram" as const,
    type: "engagement",
    message: "Your post on 'Benefits of Homeopathy in Asthma' received 147 likes and 23 comments in the last 24 hours.",
    time: "2 hours ago",
    metric: "+147 likes",
    positive: true,
  },
  {
    id: 2,
    platform: "linkedin" as const,
    type: "reach",
    message: "LinkedIn post on early glaucoma screening reached 2,840 impressions — 38% above your average.",
    time: "5 hours ago",
    metric: "2,840 impressions",
    positive: true,
  },
  {
    id: 3,
    platform: "facebook" as const,
    type: "share",
    message: "Your World Hepatitis Day content was shared 34 times across Facebook groups.",
    time: "Yesterday",
    metric: "34 shares",
    positive: true,
  },
  {
    id: 4,
    platform: "instagram" as const,
    type: "comment",
    message: "15 new comments on your Diabetes Awareness post. Tap to review and respond.",
    time: "Yesterday",
    metric: "15 comments",
    positive: true,
  },
  {
    id: 5,
    platform: "linkedin" as const,
    type: "alert",
    message: "Engagement rate dropped 12% this week. Consider posting during peak hours (Tue–Thu, 10AM–12PM).",
    time: "2 days ago",
    metric: "-12% engagement",
    positive: false,
  },
];

const PLATFORM_STYLES = {
  instagram: { icon: Instagram, color: "text-pink-500", bg: "bg-pink-50 border-pink-200", label: "Instagram" },
  linkedin: { icon: Linkedin, color: "text-blue-600", bg: "bg-blue-50 border-blue-200", label: "LinkedIn" },
  facebook: { icon: Facebook, color: "text-indigo-500", bg: "bg-indigo-50 border-indigo-200", label: "Facebook" },
};

const TYPE_ICONS: Record<string, React.FC<{ className?: string }>> = {
  engagement: Heart,
  reach: TrendingUp,
  share: Share2,
  comment: MessageSquare,
  alert: AlertCircle,
};

export default function Notifications() {
  return (
    <div className="container max-w-3xl mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">Notifications</h1>
          <p className="text-sm text-muted-foreground">Social media engagement, reach, and performance alerts from your posted content.</p>
        </div>
        <Badge variant="outline" className="gap-1.5 text-xs">
          <Bell className="w-3 h-3" /> {MOCK_NOTIFICATIONS.length} updates
        </Badge>
      </div>

      {/* Connection prompt */}
      <Card className="mb-6 border-amber-200 bg-amber-50/60">
        <CardContent className="flex items-start gap-3 py-4 px-5">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-900 mb-0.5">Connect Your Social Accounts</p>
            <p className="text-xs text-amber-800">Link your Instagram, LinkedIn, and Facebook accounts to receive live engagement data, comments, and reach metrics directly here. Previewing with sample data below.</p>
          </div>
        </CardContent>
      </Card>

      {/* Stats summary */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: "Total Likes", value: "1,247", icon: Heart, color: "text-pink-500" },
          { label: "Total Reach", value: "14.2K", icon: TrendingUp, color: "text-blue-500" },
          { label: "Total Shares", value: "89", icon: Share2, color: "text-emerald-500" },
        ].map(stat => (
          <Card key={stat.label} className="border-border/60">
            <CardContent className="py-4 px-4">
              <stat.icon className={`w-5 h-5 mb-2 ${stat.color}`} />
              <p className="text-xl font-bold text-foreground">{stat.value}</p>
              <p className="text-[11px] text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Notification list */}
      <div className="space-y-3">
        {MOCK_NOTIFICATIONS.map(n => {
          const plat = PLATFORM_STYLES[n.platform];
          const TypeIcon = TYPE_ICONS[n.type];
          return (
            <Card key={n.id} className={`border transition-colors hover:shadow-sm ${n.positive ? "border-border/60" : "border-amber-200 bg-amber-50/30"}`}>
              <CardContent className="py-4 px-5">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg border ${plat.bg} shrink-0`}>
                    <plat.icon className={`w-4 h-4 ${plat.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <Badge variant="outline" className={`text-[10px] gap-1 ${plat.bg} border-0`}>
                        {plat.label}
                      </Badge>
                      <span className={`text-xs font-semibold ${n.positive ? "text-emerald-600" : "text-amber-700"}`}>
                        {n.metric}
                      </span>
                    </div>
                    <p className="text-sm text-foreground leading-snug">{n.message}</p>
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1 mt-1.5">
                      <Clock className="w-3 h-3" /> {n.time}
                    </span>
                  </div>
                  <TypeIcon className={`w-4 h-4 shrink-0 mt-0.5 ${n.positive ? "text-muted-foreground" : "text-amber-500"}`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
