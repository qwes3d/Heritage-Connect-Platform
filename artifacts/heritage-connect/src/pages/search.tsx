import { useState } from "react";
import { useSearchPersons, getSearchPersonsQueryKey } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search as SearchIcon, MapPin, Users } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { AppLayout } from "@/components/layout";

export default function Search() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const { data: results, isLoading } = useSearchPersons(
    { q: debouncedQuery, limit: 20 },
    { query: { enabled: debouncedQuery.length > 2, queryKey: getSearchPersonsQueryKey({ q: debouncedQuery, limit: 20 }) } }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setDebouncedQuery(query);
  };

  return (
    <AppLayout>
      <div className="p-8 space-y-8 max-w-4xl mx-auto">
        <div className="space-y-2 text-center mb-8">
          <h1 className="text-4xl font-serif font-bold text-foreground">Global Registry</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">Search across all public records, families, and histories documented on HeritageConnect.</p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder="Search by name, village, state, or country..." 
              className="pl-12 h-14 text-lg rounded-full bg-card border-card-border shadow-sm focus-visible:ring-primary"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Button type="submit" size="lg" className="h-14 px-8 rounded-full bg-primary text-primary-foreground hover:bg-primary/90">
            Search
          </Button>
        </form>

        <div className="pt-6">
          {isLoading && debouncedQuery.length > 2 ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-24 w-full rounded-xl" />
              ))}
            </div>
          ) : results && results.length > 0 ? (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
              <h2 className="text-sm font-medium text-muted-foreground mb-4">Found {results.length} matches</h2>
              {results.map(person => (
                <Link key={person.id} href={`/persons/${person.id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer border-card-border hover:border-primary/30">
                    <CardContent className="p-4 flex items-center gap-4">
                      <Avatar className="h-16 w-16 border border-border">
                        <AvatarImage src={person.photoUrl || undefined} />
                        <AvatarFallback className="bg-secondary/10 text-secondary text-lg font-serif">
                          {person.firstName[0]}{person.lastName[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-serif font-bold text-foreground truncate">
                          {person.firstName} {person.lastName}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-sm text-muted-foreground">
                          {person.familyName && (
                            <span className="flex items-center gap-1">
                              <Users className="h-3.5 w-3.5" />
                              {person.familyName} Family
                            </span>
                          )}
                          {(person.village || person.state || person.country) && (
                            <span className="flex items-center gap-1 truncate">
                              <MapPin className="h-3.5 w-3.5" />
                              {[person.village, person.state, person.country].filter(Boolean).join(", ")}
                            </span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : debouncedQuery.length > 2 ? (
            <div className="text-center py-20">
              <SearchIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-30" />
              <h3 className="text-lg font-medium text-foreground mb-2">No records found</h3>
              <p className="text-muted-foreground">We couldn't find any people matching "{debouncedQuery}".</p>
            </div>
          ) : null}
        </div>
      </div>
    </AppLayout>
  );
}