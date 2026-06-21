import { useGetDashboardSummary, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Trees, Image as ImageIcon, Calendar as CalendarIcon, UserPlus, Clock } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AppLayout } from "@/components/layout";

export default function Dashboard() {
  const { data: summary, isLoading } = useGetDashboardSummary({
    query: { queryKey: getGetDashboardSummaryQueryKey() }
  });

  if (isLoading) {
    return (
      <AppLayout>
        <div className="p-8 space-y-8 max-w-7xl mx-auto">
          <div className="space-y-2">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-5 w-96" />
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32" />)}
          </div>
          <div className="grid gap-8 md:grid-cols-2">
            <Skeleton className="h-96" />
            <Skeleton className="h-96" />
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-8 space-y-8 max-w-7xl mx-auto animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground">Welcome Back</h1>
            <p className="text-muted-foreground mt-1">Here is the latest from your family trees.</p>
          </div>
          <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Link href="/families">Browse All Families</Link>
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-card border-card-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Families</CardTitle>
              <Trees className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{summary?.totalFamilies || 0}</div>
            </CardContent>
          </Card>
          <Card className="bg-card border-card-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">People Documented</CardTitle>
              <Users className="h-4 w-4 text-secondary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{summary?.totalPersons || 0}</div>
            </CardContent>
          </Card>
          <Card className="bg-card border-card-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Media Items</CardTitle>
              <ImageIcon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{summary?.totalMedia || 0}</div>
            </CardContent>
          </Card>
          <Card className="bg-card border-card-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending Matches</CardTitle>
              <UserPlus className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{summary?.pendingMatches || 0}</div>
              {!!summary?.pendingMatches && (
                <p className="text-xs text-destructive mt-1">Review needed</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <Card className="bg-card border-card-border shadow-sm col-span-1">
            <CardHeader>
              <CardTitle className="font-serif text-xl">Your Families</CardTitle>
              <CardDescription>Families you are a member of</CardDescription>
            </CardHeader>
            <CardContent>
              {summary?.families && summary.families.length > 0 ? (
                <div className="space-y-4">
                  {summary.families.map((family) => (
                    <Link key={family.id} href={`/families/${family.id}`}>
                      <div className="flex items-center p-3 rounded-lg hover:bg-muted/50 transition-colors border border-transparent hover:border-border cursor-pointer group">
                        <div className="h-12 w-12 rounded-md bg-secondary/10 flex items-center justify-center text-secondary mr-4 group-hover:scale-105 transition-transform">
                          <Trees className="h-6 w-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base font-medium text-foreground truncate">{family.name}</h3>
                          <p className="text-sm text-muted-foreground truncate">{family.originVillage || family.originState || "Origin unknown"}</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Trees className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                  <p className="text-muted-foreground mb-4">You have not joined any families yet.</p>
                  <Button asChild variant="outline">
                    <Link href="/families">Find a Family</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card border-card-border shadow-sm col-span-1">
            <CardHeader>
              <CardTitle className="font-serif text-xl flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" /> Recent Activity
              </CardTitle>
              <CardDescription>Latest updates across your network</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <p className="text-muted-foreground">Activity feed coming soon.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}