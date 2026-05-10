import React from "react";
import { useRoute } from "wouter";
import { format } from "date-fns";
import { 
  Copy, Download, ExternalLink, RefreshCw, Trash2, Calendar, Hash, Image as ImageIcon, CheckCircle2, Wand2
} from "lucide-react";
import { useGetContentBundle, useDeleteContentBundle, useRegenerateImage, useRegenerateCaptions, getGetContentBundleQueryKey, getListContentHistoryQueryKey, getGetContentStatsQueryKey } from "@workspace/api-client-react";
import type { CaptionPlatform, CaptionTone } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Separator } from "@/components/ui/separator";

const TONES: { value: CaptionTone; label: string; description: string }[] = [
  { value: "professional", label: "Professional", description: "Clinical, authoritative, evidence-based" },
  { value: "casual", label: "Casual", description: "Friendly, warm, conversational" },
  { value: "urgent", label: "Urgent", description: "Action-oriented, compelling, time-sensitive" },
];

const PLATFORMS: CaptionPlatform[] = ["instagram", "linkedin", "facebook"];

export default function BundleDetail() {
  const [, params] = useRoute("/bundle/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const id = params?.id ? parseInt(params.id, 10) : 0;

  const { data: bundle, isLoading, error } = useGetContentBundle(id, {
    query: { enabled: !!id, queryKey: getGetContentBundleQueryKey(id) }
  });

  const deleteMutation = useDeleteContentBundle();
  const regenerateImageMutation = useRegenerateImage();
  const regenerateCaptionsMutation = useRegenerateCaptions();

  const [copiedCaption, setCopiedCaption] = React.useState<string | null>(null);
  const [selectedTone, setSelectedTone] = React.useState<Record<CaptionPlatform, CaptionTone>>({
    instagram: "professional",
    linkedin: "professional",
    facebook: "professional",
  });
  const [activePlatform, setActivePlatform] = React.useState<CaptionPlatform>("instagram");

  if (error) {
    return (
      <div className="container py-24 text-center">
        <h2 className="text-2xl font-bold text-destructive mb-2">Error Loading Bundle</h2>
        <p className="text-muted-foreground mb-6">The requested content could not be found.</p>
        <Button onClick={() => setLocation("/history")}>Return to History</Button>
      </div>
    );
  }

  if (isLoading || !bundle) {
    return (
      <div className="container max-w-7xl mx-auto px-4 py-8 space-y-8">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <Skeleton className="h-10 w-96" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid lg:grid-cols-[1fr_400px] gap-8">
          <div className="space-y-8">
            <Skeleton className="h-[400px] w-full" />
            <Skeleton className="h-[300px] w-full" />
          </div>
          <Skeleton className="h-[600px] w-full" />
        </div>
      </div>
    );
  }

  const handleDelete = () => {
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Bundle deleted successfully." });
        queryClient.invalidateQueries({ queryKey: getListContentHistoryQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetContentStatsQueryKey() });
        setLocation("/history");
      },
      onError: (err) => {
        toast({ title: "Failed to delete", description: err.message, variant: "destructive" });
      }
    });
  };

  const handleRegenerateImage = () => {
    regenerateImageMutation.mutate({ id }, {
      onSuccess: (data) => {
        toast({ title: "Image regenerated." });
        queryClient.setQueryData(getGetContentBundleQueryKey(id), data);
      },
      onError: (err) => {
        toast({ title: "Failed to regenerate", description: err.message, variant: "destructive" });
      }
    });
  };

  const handleRegenerateCaptions = (platform: CaptionPlatform) => {
    const tone = selectedTone[platform];
    regenerateCaptionsMutation.mutate(
      { id, data: { platform, tone } },
      {
        onSuccess: (data) => {
          toast({ title: `${platform.charAt(0).toUpperCase() + platform.slice(1)} caption updated.` });
          queryClient.setQueryData(getGetContentBundleQueryKey(id), data);
        },
        onError: (err) => {
          toast({ title: "Failed to regenerate caption", description: err.message, variant: "destructive" });
        },
      }
    );
  };

  const copyToClipboard = (text: string, copyId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCaption(copyId);
    setTimeout(() => setCopiedCaption(null), 2000);
    toast({ title: "Copied to clipboard" });
  };

  const downloadBufferJson = () => {
    const blob = new Blob([bundle.bufferJson], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `buffer-export-${bundle.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isRegeneratingCaption = regenerateCaptionsMutation.isPending;

  return (
    <div className="container max-w-7xl mx-auto px-4 py-8 pb-24">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 border-b pb-8">
        <div>
          <div className="flex items-center gap-3 text-sm text-muted-foreground mb-3">
            <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {format(new Date(bundle.createdAt), "MMMM d, yyyy")}</span>
            <span>•</span>
            <span className="flex items-center gap-1.5 text-primary bg-primary/10 px-2 py-0.5 rounded-full font-medium">SEO Optimized</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2 text-foreground">{bundle.topic}</h1>
          <p className="text-lg text-muted-foreground">{bundle.seoTitle}</p>
        </div>
        
        <div className="flex items-center gap-3 shrink-0">
          <Button onClick={downloadBufferJson} variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Export Buffer JSON
          </Button>
          
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" className="text-destructive hover:bg-destructive/10 hover:text-destructive">
                <Trash2 className="w-4 h-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Bundle?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete the content bundle and remove the data from our servers.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_400px] gap-8 items-start">
        {/* Left Column: Script & Captions */}
        <div className="space-y-8">
          
          {/* Video Script Section */}
          <Card className="border-border/60 shadow-sm overflow-hidden">
            <div className="bg-muted/30 px-6 py-4 border-b border-border flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Video Script</CardTitle>
                <CardDescription>Optimized for TikTok, Reels, and Shorts</CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(`${bundle.videoScript.hook}\n\n${bundle.videoScript.body}\n\n${bundle.videoScript.cta}`, 'script')}>
                {copiedCaption === 'script' ? <CheckCircle2 className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
                <span className="ml-2">Copy All</span>
              </Button>
            </div>
            <CardContent className="p-6">
              <div className="space-y-6">
                <div className="relative pl-6 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-destructive/60 before:rounded-full">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-destructive mb-2">0-3s Hook</h4>
                  <p className="text-foreground leading-relaxed text-lg font-medium">{bundle.videoScript.hook}</p>
                </div>
                
                <Separator />
                
                <div className="relative pl-6 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-primary/60 before:rounded-full">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-primary mb-2">Educational Body</h4>
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{bundle.videoScript.body}</p>
                </div>

                <Separator />
                
                <div className="relative pl-6 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-success/60 before:rounded-full">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-success mb-2">Call To Action</h4>
                  <p className="text-foreground leading-relaxed font-medium">{bundle.videoScript.cta}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Captions Section */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="bg-muted/30 border-b border-border pb-4 pt-6">
              <CardTitle className="text-lg">Platform Captions</CardTitle>
              <CardDescription>Select a tone and regenerate any caption independently</CardDescription>
            </CardHeader>
            <Tabs
              value={activePlatform}
              onValueChange={(v) => setActivePlatform(v as CaptionPlatform)}
              className="w-full"
            >
              <div className="px-6 pt-4">
                <TabsList className="grid w-full grid-cols-3 h-10">
                  <TabsTrigger value="instagram">Instagram</TabsTrigger>
                  <TabsTrigger value="linkedin">LinkedIn</TabsTrigger>
                  <TabsTrigger value="facebook">Facebook</TabsTrigger>
                </TabsList>
              </div>
              
              {PLATFORMS.map((platform) => (
                <TabsContent key={platform} value={platform} className="p-6 m-0 border-none space-y-4">
                  {/* Tone Selector */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Caption Tone</p>
                    <div className="grid grid-cols-3 gap-2">
                      {TONES.map((tone) => {
                        const isActive = selectedTone[platform] === tone.value;
                        return (
                          <button
                            key={tone.value}
                            onClick={() => setSelectedTone((prev) => ({ ...prev, [platform]: tone.value }))}
                            className={[
                              "rounded-lg border px-3 py-2.5 text-left transition-all",
                              isActive
                                ? "border-primary bg-primary/8 ring-1 ring-primary"
                                : "border-border/60 bg-card hover:bg-muted/40 hover:border-border",
                            ].join(" ")}
                          >
                            <p className={`text-sm font-semibold ${isActive ? "text-primary" : "text-foreground"}`}>{tone.label}</p>
                            <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{tone.description}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Caption Text */}
                  <div className="bg-muted/20 rounded-lg p-5 border border-border/50 font-mono text-sm leading-relaxed whitespace-pre-wrap relative group min-h-[90px]">
                    {isRegeneratingCaption ? (
                      <div className="flex items-center gap-2 text-muted-foreground py-2">
                        <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                        <span className="text-sm">Rewriting caption...</span>
                      </div>
                    ) : (
                      <>
                        {bundle.captions[platform]}
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => copyToClipboard(bundle.captions[platform], platform)}
                        >
                          {copiedCaption === platform ? <CheckCircle2 className="w-4 h-4 text-success mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                          Copy
                        </Button>
                      </>
                    )}
                  </div>

                  {/* Regenerate Button */}
                  <Button
                    onClick={() => handleRegenerateCaptions(platform)}
                    disabled={isRegeneratingCaption}
                    className="w-full gap-2"
                    variant="outline"
                  >
                    <Wand2 className="w-4 h-4" />
                    Regenerate as {TONES.find((t) => t.value === selectedTone[platform])?.label}
                  </Button>
                </TabsContent>
              ))}
            </Tabs>
          </Card>

          {/* Research Sources */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <ExternalLink className="w-5 h-5 text-muted-foreground" />
              Research Sources
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {bundle.researchItems.map((item, i) => (
                <a 
                  key={i} 
                  href={item.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block p-4 rounded-lg border border-border/60 bg-card hover:bg-muted/30 transition-colors group"
                >
                  <h4 className="font-semibold text-sm line-clamp-1 mb-1 group-hover:text-primary">{item.title}</h4>
                  <p className="text-xs text-muted-foreground line-clamp-2">{item.snippet}</p>
                </a>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Image & Metadata */}
        <div className="space-y-6 lg:sticky lg:top-24">
          <Card className="border-border/60 shadow-sm overflow-hidden">
            <CardHeader className="bg-muted/30 border-b border-border pb-4 pt-5 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base flex items-center gap-2">
                <ImageIcon className="w-4 h-4" /> AI Visual
              </CardTitle>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleRegenerateImage}
                disabled={regenerateImageMutation.isPending}
                title="Regenerate Image"
              >
                <RefreshCw className={`w-4 h-4 ${regenerateImageMutation.isPending ? 'animate-spin' : ''}`} />
              </Button>
            </CardHeader>
            <div className="aspect-square relative bg-muted flex items-center justify-center">
              {regenerateImageMutation.isPending ? (
                <div className="flex flex-col items-center gap-3 text-muted-foreground">
                  <RefreshCw className="w-8 h-8 animate-spin" />
                  <span className="text-sm font-medium">Generating visual...</span>
                </div>
              ) : bundle.imageUrl ? (
                <img 
                  src={bundle.imageUrl} 
                  alt={bundle.topic} 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-3 text-muted-foreground">
                  <ImageIcon className="w-12 h-12 opacity-20" />
                  <span className="text-sm">No image generated</span>
                </div>
              )}
            </div>
          </Card>

          <Card className="border-border/60 shadow-sm">
            <CardHeader className="bg-muted/30 border-b border-border pb-4 pt-5">
              <CardTitle className="text-base flex items-center gap-2">
                <Hash className="w-4 h-4" /> Hashtags
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5">
              <div className="flex flex-wrap gap-2">
                {bundle.hashtags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="px-2.5 py-1 text-xs font-medium">
                    {tag.startsWith('#') ? tag : `#${tag}`}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
