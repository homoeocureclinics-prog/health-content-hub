import React, { useState } from "react";
import { useLocation } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Sparkles, ArrowRight, Radio, Share2 } from "lucide-react";
import {
  useGenerateContent,
  getGetContentStatsQueryKey,
  getListContentHistoryQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import NewsTickerFeed from "@/components/NewsTickerFeed";
import SocialConnectPanel from "@/components/SocialConnectPanel";

type AiEngine = "openai" | "gemini" | "perplexity";
type UpperTab = "social" | "live";

const ENGINE_OPTIONS: { id: AiEngine; label: string; description: string; color: string }[] = [
  {
    id: "openai",
    label: "GPT-5.4",
    description: "OpenAI",
    color: "border-emerald-500 bg-emerald-50 text-emerald-700",
  },
  {
    id: "gemini",
    label: "Gemini Flash",
    description: "Google",
    color: "border-blue-500 bg-blue-50 text-blue-700",
  },
  {
    id: "perplexity",
    label: "Sonar Pro",
    description: "Perplexity",
    color: "border-violet-500 bg-violet-50 text-violet-700",
  },
];

const formSchema = z.object({
  topic: z.string().min(3, "Topic must be at least 3 characters").max(100),
  clinicName: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const generateContent = useGenerateContent();
  const [selectedEngine, setSelectedEngine] = useState<AiEngine>("openai");
  const [upperTab, setUpperTab] = useState<UpperTab>("social");

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { topic: "", clinicName: "" },
  });

  const onSubmit = (values: FormValues) => {
    generateContent.mutate(
      {
        data: {
          topic: values.topic,
          clinicName: values.clinicName || null,
          aiEngine: selectedEngine,
        },
      },
      {
        onSuccess: (data) => {
          toast({
            title: "Content generated successfully",
            description: `Bundle created using ${selectedEngine === "openai" ? "GPT-5.4" : selectedEngine === "gemini" ? "Gemini Flash" : "Perplexity Sonar Pro"}.`,
          });
          queryClient.invalidateQueries({ queryKey: getListContentHistoryQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetContentStatsQueryKey() });
          setLocation(`/bundle/${data.id}`);
        },
        onError: (error) => {
          toast({
            title: "Generation failed",
            description: error.message || "An unexpected error occurred.",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <div className="flex flex-col min-h-[calc(100dvh-113px)]">

      {/* ── UPPER SECTION: Tabbed — Social Connect | Live Updates ── */}
      <section className="border-b border-border/60 bg-gradient-to-b from-slate-50 to-background">
        {/* Tab bar */}
        <div className="container max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-0 border-b border-border/40">
            <button
              onClick={() => setUpperTab("social")}
              className={[
                "relative flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px",
                upperTab === "social"
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:border-border",
              ].join(" ")}
            >
              <Share2 className="w-4 h-4" />
              Social Media
            </button>

            <button
              onClick={() => setUpperTab("live")}
              className={[
                "relative flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px",
                upperTab === "live"
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:border-border",
              ].join(" ")}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
              </span>
              <span className="flex items-center gap-1.5">
                <Radio className="w-4 h-4" />
                Live Updates
              </span>
              <span className="ml-1 rounded-full bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 leading-none tracking-wide uppercase">
                Live
              </span>
            </button>
          </div>
        </div>

        {/* Tab content */}
        <div className="container max-w-7xl mx-auto">
          {upperTab === "social" ? (
            <SocialConnectPanel />
          ) : (
            <div className="py-5">
              <NewsTickerFeed />
            </div>
          )}
        </div>
      </section>

      {/* ── LOWER HALF: Content Generator ── */}
      <section className="flex-1 py-10 bg-background">
        <div className="container max-w-4xl mx-auto px-4">
          <div className="mb-8 text-center max-w-2xl mx-auto">
            <h1 className="text-3xl font-bold tracking-tight text-foreground mb-3">
              Generate Precision Content
            </h1>
            <p className="text-base text-muted-foreground">
              Enter a medical topic, and we'll engineer a complete, post-ready social media bundle — video scripts, platform captions, hashtags, and AI imagery.
            </p>
          </div>

          <Card className="border-border/50 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-blue-400 to-emerald-400" />
            <CardHeader className="pb-6 pt-8 text-center border-b border-border/50 bg-muted/20">
              <CardTitle className="text-xl font-semibold">New Content Bundle</CardTitle>
              <CardDescription>Target a specific topic or condition</CardDescription>
            </CardHeader>
            <CardContent className="pt-8 pb-10 px-8 sm:px-12">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-7">
                  <FormField
                    control={form.control}
                    name="topic"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base">Medical Topic</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. Benefits of early glaucoma screening..."
                            className="h-13 text-base px-4"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="clinicName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base flex items-center gap-2">
                          Clinic Name{" "}
                          <span className="text-xs font-normal text-muted-foreground">(Optional)</span>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Apex Eye Institute" className="h-12 px-4" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* AI Engine Selector */}
                  <div>
                    <p className="text-base font-medium mb-3">AI Engine</p>
                    <div className="grid grid-cols-3 gap-3">
                      {ENGINE_OPTIONS.map((engine) => {
                        const isSelected = selectedEngine === engine.id;
                        return (
                          <button
                            key={engine.id}
                            type="button"
                            onClick={() => setSelectedEngine(engine.id)}
                            className={[
                              "flex flex-col items-center gap-1 rounded-lg border-2 px-3 py-3 transition-all text-center cursor-pointer",
                              isSelected
                                ? engine.color + " shadow-sm"
                                : "border-border bg-background text-muted-foreground hover:border-muted-foreground hover:bg-muted/40",
                            ].join(" ")}
                          >
                            <span className="text-sm font-bold leading-tight">{engine.label}</span>
                            <span className="text-[11px] opacity-80">{engine.description}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2">
                    <Button
                      type="submit"
                      size="lg"
                      className="w-full h-13 text-base font-semibold shadow-md group"
                      disabled={generateContent.isPending}
                    >
                      {generateContent.isPending ? (
                        <span className="flex items-center gap-2">
                          <Sparkles className="w-5 h-5 animate-pulse" />
                          Engineering Content…
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-2 w-full">
                          Generate Everything
                          <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                        </span>
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
