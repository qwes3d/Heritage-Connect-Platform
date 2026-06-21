import { AppLayout } from "@/components/layout";
import { useParams, Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { User, MapPin, Calendar, GitMerge } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PersonProfile() {
  const { id } = useParams();
  
  return (
    <AppLayout>
      <div className="p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="md:w-1/3 space-y-6">
            <div className="aspect-[3/4] rounded-xl overflow-hidden bg-secondary/10 border border-border shadow-lg relative">
              <div className="absolute inset-0 flex items-center justify-center">
                <User className="h-24 w-24 text-secondary/30" />
              </div>
            </div>
            
            <Card className="bg-card">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Birth</p>
                    <p className="text-sm text-muted-foreground">Unknown</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Birthplace</p>
                    <p className="text-sm text-muted-foreground">Unknown</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="md:w-2/3 space-y-8">
            <div>
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground">Person Profile</h1>
              <p className="text-xl text-primary mt-2 italic">Loading details...</p>
            </div>

            <section className="prose prose-stone max-w-none">
              <h2 className="font-serif text-2xl border-b border-border pb-2">Biography</h2>
              <p className="text-muted-foreground italic">No biographical information provided.</p>
            </section>

            <section>
              <h2 className="font-serif text-2xl border-b border-border pb-2 mb-4">Immediate Family</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg border border-dashed border-border text-center text-muted-foreground text-sm">
                  <GitMerge className="h-6 w-6 mx-auto mb-2 opacity-50" />
                  No relatives documented
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}