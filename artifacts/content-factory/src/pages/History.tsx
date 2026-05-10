import React from "react";
import { format } from "date-fns";
import { Link } from "wouter";
import { Search, Calendar, Image as ImageIcon, ChevronRight } from "lucide-react";
import { useListContentHistory, getListContentHistoryQueryKey } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function History() {
  const [search, setSearch] = React.useState("");
  
  const { data: bundles, isLoading } = useListContentHistory({
    query: { queryKey: getListContentHistoryQueryKey() }
  });

  const filteredBundles = React.useMemo(() => {
    if (!bundles) return [];
    if (!search) return bundles;
    const lower = search.toLowerCase();
    return bundles.filter(
      (b) => b.topic.toLowerCase().includes(lower) || b.seoTitle.toLowerCase().includes(lower)
    );
  }, [bundles, search]);

  return (
    <div className="container max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Content History</h1>
          <p className="text-muted-foreground">Browse and retrieve previously generated bundles.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search topics..." 
            className="pl-9 bg-card"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="w-full h-48 rounded-none" />
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : filteredBundles.length === 0 ? (
        <div className="text-center py-24 bg-muted/20 rounded-xl border border-dashed">
          <FileText className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-1">No bundles found</h3>
          <p className="text-muted-foreground">Try adjusting your search or generate a new topic.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBundles.map((bundle) => (
            <Link key={bundle.id} href={`/bundle/${bundle.id}`} className="group block">
              <Card className="h-full overflow-hidden hover:shadow-md transition-shadow duration-200 border-border/60 group-hover:border-primary/30">
                <div className="aspect-video relative bg-muted flex items-center justify-center overflow-hidden">
                  {bundle.imageUrl ? (
                    <img 
                      src={bundle.imageUrl} 
                      alt={bundle.topic} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <ImageIcon className="w-10 h-10 text-muted-foreground/30" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                <CardHeader className="p-5">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{format(new Date(bundle.createdAt), "MMM d, yyyy")}</span>
                  </div>
                  <CardTitle className="text-xl line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                    {bundle.topic}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-5 pt-0">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {bundle.seoTitle}
                  </p>
                </CardContent>
                <CardFooter className="p-5 pt-0 flex justify-between items-center text-sm text-primary font-medium">
                  <span className="flex items-center gap-1">
                    View Bundle <ChevronRight className="w-4 h-4" />
                  </span>
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

// Needed local import missing
import { FileText } from "lucide-react";
