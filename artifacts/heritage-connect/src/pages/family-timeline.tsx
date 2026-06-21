import { useParams } from "wouter";
import { AppLayout } from "@/components/layout";
import { useListEvents, getListEventsQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar as CalendarIcon, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function FamilyTimeline() {
  const { id } = useParams();
  const familyId = parseInt(id || "0", 10);

  const { data: events, isLoading } = useListEvents(
    { familyId },
    { query: { enabled: !!familyId, queryKey: getListEventsQueryKey({ familyId }) } }
  );

  return (
    <AppLayout>
      <div className="p-8 max-w-4xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground">Timeline</h1>
            <p className="text-muted-foreground mt-1">Key events and milestones in the family history.</p>
          </div>
          <Button className="bg-primary text-primary-foreground">Add Event</Button>
        </div>

        <div className="relative border-l-2 border-border pl-6 ml-4 space-y-12 py-4">
          {isLoading ? (
            Array(3).fill(0).map((_, i) => (
              <div key={i} className="relative">
                <div className="absolute -left-[35px] h-4 w-4 rounded-full bg-muted border-2 border-background" />
                <Skeleton className="h-24 w-full rounded-xl" />
              </div>
            ))
          ) : events && events.length > 0 ? (
            events.map((event) => (
              <div key={event.id} className="relative animate-in fade-in slide-in-from-bottom-4">
                <div className="absolute -left-[35px] h-4 w-4 rounded-full bg-primary border-2 border-background ring-4 ring-background" />
                
                <div className="bg-card border border-border rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-2 text-sm font-medium text-primary mb-2">
                    <CalendarIcon className="h-4 w-4" />
                    <span>{event.eventDate ? new Date(event.eventDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : 'Date Unknown'}</span>
                  </div>
                  
                  <h3 className="text-xl font-serif font-bold text-foreground mb-2">{event.title}</h3>
                  
                  {event.location && (
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-3">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>{event.location}</span>
                    </div>
                  )}
                  
                  {event.description && (
                    <p className="text-muted-foreground">{event.description}</p>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="relative">
              <div className="absolute -left-[35px] h-4 w-4 rounded-full bg-muted border-2 border-background" />
              <p className="text-muted-foreground italic py-2">The timeline is waiting for its first story.</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}