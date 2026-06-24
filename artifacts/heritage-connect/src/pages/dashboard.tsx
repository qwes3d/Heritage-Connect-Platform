import { useGetDashboardSummary, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Trees, Image as ImageIcon, UserPlus, Clock, ArrowRight } from "lucide-react";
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
        <div className="p-6 space-y-6 max-w-4xl mx-auto">
          <Skeleton className="h-8 w-48" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-72 rounded-xl" />
            <Skeleton className="h-72 rounded-xl" />
          </div>
        </div>
      </AppLayout>
    );
  }

  const stats = [
    { label: "Total Families", value: summary?.totalFamilies ?? 0, icon: Trees, color: "bg-blue-100 text-blue-600" },
    { label: "People Documented", value: summary?.totalPersons ?? 0, icon: Users, color: "bg-green-100 text-green-600" },
    { label: "Media Items", value: summary?.totalMedia ?? 0, icon: ImageIcon, color: "bg-purple-100 text-purple-600" },
    { label: "Pending Matches", value: summary?.pendingMatches ?? 0, icon: UserPlus, color: "bg-orange-100 text-orange-600" },
  ];

  return (
    <AppLayout>
      <div className="p-6 space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">Welcome Back</h1>
          <Button asChild size="sm" className="rounded-lg font-semibold">
            <Link href="/families">Browse Families</Link>
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <Card key={label} className="rounded-xl border border-card-border shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="pt-5 pb-4 px-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-muted-foreground">{label}</span>
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center ${color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-foreground">{value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="rounded-xl border border-card-border shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold text-foreground">Your Families</CardTitle>
                <Link href="/families">
                  <button className="text-primary text-sm font-semibold hover:underline">See all</button>
                </Link>
              </div>
              <CardDescription className="text-xs">Families you are a member of</CardDescription>
            </CardHeader>
            <CardContent>
              {summary?.families && summary.families.length > 0 ? (
                <div className="space-y-2">
                  {summary.families.map((family) => (
                    <Link key={family.id} href={`/families/${family.id}`}>
                      <div className="flex items-center p-3 rounded-xl hover:bg-muted transition-colors cursor-pointer group">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary mr-3 flex-shrink-0">
                          <Trees className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">{family.name}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {family.originVillage || family.originState || "Origin unknown"}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                    <Trees className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">You haven't joined any families yet.</p>
                  <Button asChild size="sm" className="rounded-lg font-semibold">
                    <Link href="/families">Find a Family</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-card-border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                Recent Activity
              </CardTitle>
              <CardDescription className="text-xs">Latest updates across your network</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                  <Clock className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">Activity feed coming soon.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
