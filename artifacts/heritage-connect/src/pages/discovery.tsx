import { AppLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Compass } from "lucide-react";

export default function Discovery() {
  return (
    <AppLayout>
      <div className="p-8 space-y-8 max-w-5xl mx-auto">
        <div className="space-y-2">
          <h1 className="text-3xl font-serif font-bold text-foreground">Relative Discovery</h1>
          <p className="text-muted-foreground">Discover potential connections across different family trees based on shared origins, names, and locations.</p>
        </div>

        <Card className="bg-card border-dashed border-2">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center">
            <Compass className="h-16 w-16 text-primary mb-6 opacity-80" />
            <h2 className="text-2xl font-serif font-bold text-foreground mb-2">Discovery Engine</h2>
            <p className="text-muted-foreground max-w-md mb-6">
              Our matching algorithm analyzes names, villages, clans, and other historical markers to find potential relatives in other public trees.
            </p>
            <p className="text-sm font-medium px-4 py-2 bg-secondary/10 text-secondary rounded-full">
              Add more details to your own family tree to unlock discoveries.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}