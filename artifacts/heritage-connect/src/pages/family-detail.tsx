import { useGetFamily, getGetFamilyQueryKey, useGetFamilyMembers, getGetFamilyMembersQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { AppLayout } from "@/components/layout";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Users, Calendar, Image as ImageIcon, GitFork, Clock } from "lucide-react";

export default function FamilyDetail() {
  const { id } = useParams();
  const familyId = parseInt(id || "0", 10);

  const { data: family, isLoading: isLoadingFamily } = useGetFamily(familyId, {
    query: { enabled: !!familyId, queryKey: getGetFamilyQueryKey(familyId) }
  });

  const { data: members, isLoading: isLoadingMembers } = useGetFamilyMembers(familyId, {
    query: { enabled: !!familyId, queryKey: getGetFamilyMembersQueryKey(familyId) }
  });

  if (isLoadingFamily) {
    return (
      <AppLayout>
        <div className="w-full h-64 bg-muted animate-pulse" />
        <div className="p-8 max-w-6xl mx-auto space-y-8 -mt-16 relative z-10">
          <Skeleton className="h-32 w-full rounded-xl" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-6">
              <Skeleton className="h-64 w-full" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-96 w-full" />
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!family) return <AppLayout><div className="p-8 text-center">Family not found</div></AppLayout>;

  const originDetails = [family.originVillage, family.originLga, family.originState, family.originCountry].filter(Boolean);

  return (
    <AppLayout>
      <div className="w-full h-64 md:h-80 relative bg-secondary/20 flex items-center justify-center overflow-hidden">
        {family.coverPhotoUrl ? (
          <img src={family.coverPhotoUrl} alt={family.name} className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-secondary/80 mix-blend-multiply" />
        )}
        <div className="absolute inset-0 bg-black/40" />
      </div>

      <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8 -mt-20 relative z-10">
        <Card className="border-none shadow-xl bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
          <CardContent className="p-6 md:p-8 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
            <div>
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground tracking-tight">
                {family.name} Family
              </h1>
              {originDetails.length > 0 && (
                <div className="flex items-center gap-2 mt-3 text-muted-foreground font-medium">
                  <MapPin className="h-5 w-5 text-primary" />
                  <span>{originDetails.join(", ")}</span>
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90 flex-1 md:flex-auto">
                <Link href={`/families/${family.id}/tree`}>
                  <GitFork className="h-4 w-4 mr-2" /> View Tree
                </Link>
              </Button>
              <Button asChild variant="outline" className="flex-1 md:flex-auto">
                <Link href={`/families/${family.id}/gallery`}>
                  <ImageIcon className="h-4 w-4 mr-2" /> Gallery
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section className="prose prose-stone dark:prose-invert max-w-none">
              <h2 className="font-serif text-2xl text-foreground">Family History</h2>
              {family.description ? (
                <p className="text-lg leading-relaxed text-muted-foreground whitespace-pre-wrap">
                  {family.description}
                </p>
              ) : (
                <p className="text-lg text-muted-foreground italic">
                  The history of the {family.name} family is waiting to be written.
                </p>
              )}
            </section>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="bg-card shadow-sm text-center py-6">
                <Users className="h-6 w-6 text-primary mx-auto mb-2" />
                <div className="text-3xl font-bold font-serif">{family.personCount || 0}</div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Relatives</div>
              </Card>
              <Card className="bg-card shadow-sm text-center py-6">
                <Calendar className="h-6 w-6 text-secondary mx-auto mb-2" />
                <div className="text-3xl font-bold font-serif">{family.createdAt ? new Date(family.createdAt).getFullYear() : "-"}</div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Est. on Platform</div>
              </Card>
              <Card className="bg-card shadow-sm text-center py-6">
                <Clock className="h-6 w-6 text-primary mx-auto mb-2" />
                <div className="text-3xl font-bold font-serif">4</div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Generations</div>
              </Card>
              <Card className="bg-card shadow-sm text-center py-6">
                <ImageIcon className="h-6 w-6 text-secondary mx-auto mb-2" />
                <div className="text-3xl font-bold font-serif">0</div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Media Items</div>
              </Card>
            </div>
          </div>

          <div className="space-y-6">
            <Card className="bg-card shadow-sm">
              <CardHeader>
                <CardTitle className="font-serif text-xl flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" /> Contributors
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingMembers ? (
                  <div className="space-y-3">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : members && members.length > 0 ? (
                  <div className="space-y-4">
                    {members.map((member) => (
                      <div key={member.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-secondary/10 flex items-center justify-center text-secondary font-medium">
                            {member.clerkUserId.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">User {member.id}</p>
                            <p className="text-xs text-muted-foreground capitalize">{member.role}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No contributors yet.</p>
                )}
              </CardContent>
            </Card>

            <Card className="bg-primary/5 border-primary/20 shadow-sm">
              <CardContent className="p-6 text-center">
                <h3 className="font-serif font-bold text-lg text-primary mb-2">Contribute</h3>
                <p className="text-sm text-muted-foreground mb-4">Are you a member of this family? Join to add relatives, photos, and stories.</p>
                <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">Request to Join</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}