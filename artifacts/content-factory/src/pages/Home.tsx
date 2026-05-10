import React from "react";
import { useLocation } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Sparkles, ArrowRight } from "lucide-react";
import { useGenerateContent, useGetContentStats, getGetContentStatsQueryKey, getListContentHistoryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";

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

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: "",
      clinicName: "",
    },
  });

  const onSubmit = (values: FormValues) => {
    generateContent.mutate({
      data: {
        topic: values.topic,
        clinicName: values.clinicName || null,
      }
    }, {
      onSuccess: (data) => {
        toast({
          title: "Content generated successfully",
          description: "Your social media bundle is ready.",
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
      }
    });
  };

  return (
    <div className="container max-w-4xl mx-auto px-4 py-12">
      <div className="mb-10 text-center max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold tracking-tight text-foreground mb-4">
          Generate Precision Content
        </h1>
        <p className="text-lg text-muted-foreground">
          Enter a medical topic, and we'll engineer a complete, post-ready social media bundle including video scripts, platform-optimized captions, and AI imagery.
        </p>
      </div>

      <Card className="border-border/50 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-blue-400 to-emerald-400"></div>
        <CardHeader className="pb-6 pt-8 text-center border-b border-border/50 bg-muted/20">
          <CardTitle className="text-2xl font-semibold">New Content Bundle</CardTitle>
          <CardDescription>Target a specific topic or condition</CardDescription>
        </CardHeader>
        <CardContent className="pt-8 pb-10 px-8 sm:px-12">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base">Medical Topic</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g. Benefits of early glaucoma screening..." 
                        className="h-14 text-lg px-4"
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
                      Clinic Name <span className="text-xs font-normal text-muted-foreground">(Optional)</span>
                    </FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g. Apex Eye Institute" 
                        className="h-12 px-4"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-4">
                <Button 
                  type="submit" 
                  size="lg" 
                  className="w-full h-14 text-lg font-semibold shadow-md group"
                  disabled={generateContent.isPending}
                >
                  {generateContent.isPending ? (
                    <span className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 animate-pulse" />
                      Engineering Content...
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
  );
}
