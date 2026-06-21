import { useState } from "react";
import { useListFamilies, getListFamiliesQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Trees, Search, MapPin, Users, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { AppLayout } from "@/components/layout";

export default function Families() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: families, isLoading } = useListFamilies({
    query: { queryKey: getListFamiliesQueryKey() }
  });

  const filteredFamilies = families?.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (f.originVillage && f.originVillage.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <AppLayout>
      <div className="p-8 space-y-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground">Family Trees</h1>
            <p className="text-muted-foreground mt-1">Browse and join existing family histories or start a new one.</p>
          </div>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="h-4 w-4 mr-2" /> Create Family
          </Button>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search families by name or origin..." 
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="h-32 w-full rounded-none" />
                <CardHeader>
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
              </Card>
            ))}
          </div>
        ) : filteredFamilies && filteredFamilies.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 animate-in fade-in duration-500">
            {filteredFamilies.map((family) => (
              <Card key={family.id} className="overflow-hidden hover:shadow-md transition-shadow group flex flex-col">
                <div className="h-32 bg-secondary/10 flex items-center justify-center relative overflow-hidden">
                  {family.coverPhotoUrl ? (
                    <img src={family.coverPhotoUrl} alt={family.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <Trees className="h-12 w-12 text-secondary/40 group-hover:scale-110 transition-transform duration-500" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                <CardHeader>
                  <CardTitle className="font-serif text-xl text-foreground line-clamp-1">{family.name} Family</CardTitle>
                  <CardDescription className="flex items-center gap-1 text-xs">
                    <MapPin className="h-3 w-3" />
                    <span className="truncate">
                      {[family.originVillage, family.originState, family.originCountry].filter(Boolean).join(", ") || "Origin unknown"}
                    </span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {family.description || "A documented family history on HeritageConnect."}
                  </p>
                  
                  <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span>{family.personCount || 0} members</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="pt-0">
                  <Button asChild variant="outline" className="w-full hover:bg-primary hover:text-primary-foreground">
                    <Link href={`/families/${family.id}`}>View Tree</Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-card rounded-lg border border-dashed border-border">
            <Trees className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium text-foreground mb-2">No families found</h3>
            <p className="text-muted-foreground mb-6">We couldn't find any families matching your search.</p>
            <Button className="bg-primary text-primary-foreground">Create a New Family</Button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}